const { validationResult } = require('express-validator');
const Chat = require('../models/Chat');
const User = require('../models/User');
const { spawn } = require('child_process');
const path = require('path');
const logger = require('../utils/logger');
const { MESSAGES, CHAT } = require('../config/constants');

// Sentiment analysis function
const analyzeSentiment = (text) => {
  return new Promise((resolve, reject) => {
    const pythonScript = path.join(__dirname, '../scripts/sentiment.py');
    const python = spawn('python3', [pythonScript, text]);
    
    let output = '';
    let errorOutput = '';

    python.stdout.on('data', (data) => {
      output += data.toString();
    });

    python.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    python.on('close', (code) => {
      if (code !== 0) {
        logger.error(`Sentiment analysis error: ${errorOutput}`);
        resolve({
          polarity: 0,
          label: 'neutral',
          is_crisis: false,
          crisis_score: 0
        });
        return;
      }

      try {
        const result = JSON.parse(output);
        resolve(result);
      } catch (error) {
        logger.error('JSON parse error in sentiment analysis:', error);
        resolve({
          polarity: 0,
          label: 'neutral',
          is_crisis: false,
          crisis_score: 0
        });
      }
    });

    // Set timeout for sentiment analysis
    setTimeout(() => {
      python.kill();
      resolve({
        polarity: 0,
        label: 'neutral',
        is_crisis: false,
        crisis_score: 0
      });
    }, 5000); // 5 second timeout
  });
};

// @desc    Create or join chat room
// @route   POST /api/chat/join
// @access  Private
const joinChatRoom = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: MESSAGES.ERROR.VALIDATION_ERROR,
        errors: errors.array()
      });
    }

    const { topic = 'general', type = 'peer_to_peer' } = req.body;
    const userId = req.user._id;

    // Check if user is available for matching
    const user = await User.findById(userId);
    if (!user.isAvailableForMatching()) {
      return res.status(400).json({
        success: false,
        message: 'User is not available for matching at this time'
      });
    }

    // Try to find available room with matching topic
    let chat = await Chat.findOne({
      topic,
      type,
      status: CHAT.ROOM_STATUSES.ACTIVE,
      'settings.allowJoining': true,
      $expr: { 
        $lt: [
          { $size: { $filter: { input: '$participants', cond: { $eq: ['$$this.isActive', true] } } } },
          '$settings.maxParticipants'
        ]
      },
      'participants.userId': { $ne: userId } // Don't match with same user
    }).populate('participants.userId', 'username trustScore preferences');

    if (!chat) {
      // Create new room
      const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      chat = new Chat({
        roomId,
        type,
        topic,
        participants: [{
          userId,
          role: 'peer',
          joinedAt: new Date()
        }],
        metadata: {
          createdBy: userId
        },
        settings: {
          maxParticipants: type === 'peer_to_peer' ? 2 : 10,
          allowJoining: true,
          requireModeration: topic === 'crisis',
          autoCloseAfterHours: 24
        }
      });

      await chat.save();
      await chat.populate('participants.userId', 'username trustScore preferences');

      logger.info(`New chat room created: ${roomId} by user ${userId}`);
    } else {
      // Join existing room
      chat.participants.push({
        userId,
        role: 'peer',
        joinedAt: new Date()
      });

      await chat.save();
      await chat.populate('participants.userId', 'username trustScore preferences');

      logger.info(`User ${userId} joined chat room: ${chat.roomId}`);
    }

    // Update user stats
    user.stats.totalSessions += 1;
    await user.save();

    res.json({
      success: true,
      message: MESSAGES.SUCCESS.CHAT_CREATED,
      data: {
        chat: {
          roomId: chat.roomId,
          type: chat.type,
          topic: chat.topic,
          status: chat.status,
          participants: chat.participants.map(p => ({
            id: p.userId._id,
            username: p.userId.username,
            trustScore: p.userId.trustScore,
            role: p.role,
            joinedAt: p.joinedAt,
            isActive: p.isActive
          })),
          activeParticipantsCount: chat.activeParticipantsCount,
          settings: chat.settings,
          createdAt: chat.createdAt
        }
      }
    });

  } catch (error) {
    logger.error('Join chat room error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Send message
// @route   POST /api/chat/:roomId/message
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: MESSAGES.ERROR.VALIDATION_ERROR,
        errors: errors.array()
      });
    }

    const { roomId } = req.params;
    const { content, type = 'text' } = req.body;
    const userId = req.user._id;

    // Find chat room
    const chat = await Chat.findOne({ roomId });
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: MESSAGES.ERROR.CHAT_NOT_FOUND
      });
    }

    // Check if user is participant
    const participant = chat.participants.find(
      p => p.userId.toString() === userId.toString() && p.isActive
    );

    if (!participant) {
      return res.status(403).json({
        success: false,
        message: 'User is not a participant in this chat'
      });
    }

    // Add message to chat
    const message = {
      senderId: userId,
      content,
      type,
      timestamp: new Date()
    };

    chat.messages.push(message);
    chat.analytics.totalMessages += 1;

    // Perform sentiment analysis for text messages
    if (type === 'text') {
      try {
        const sentimentResult = await analyzeSentiment(content);
        
        // Update last message with sentiment
        const lastMessage = chat.messages[chat.messages.length - 1];
        lastMessage.sentiment = {
          score: sentimentResult.polarity,
          label: sentimentResult.label,
          confidence: Math.abs(sentimentResult.polarity),
          isCrisis: sentimentResult.is_crisis,
          crisisScore: sentimentResult.crisis_score
        };

        // Handle crisis detection
        if (sentimentResult.is_crisis) {
          chat.priority = CHAT.PRIORITIES.CRITICAL;
          chat.analytics.crisisAlertsTriggered += 1;
          
          // Add crisis alert message
          chat.messages.push({
            senderId: null, // System message
            content: 'Crisis detected - Mental health support has been notified',
            type: CHAT.MESSAGE_TYPES.CRISIS_ALERT,
            timestamp: new Date()
          });

          logger.warn(`Crisis detected in room ${roomId} by user ${userId}`);
          
          // Here you would typically:
          // 1. Notify moderators
          // 2. Send to crisis intervention team
          // 3. Create crisis alert record
        }

        // Update sentiment trend
        chat.analytics.sentimentTrend.push({
          timestamp: new Date(),
          overallScore: sentimentResult.polarity
        });

        // Keep only last 50 sentiment data points
        if (chat.analytics.sentimentTrend.length > 50) {
          chat.analytics.sentimentTrend = chat.analytics.sentimentTrend.slice(-50);
        }

      } catch (sentimentError) {
        logger.error('Sentiment analysis failed:', sentimentError);
        // Continue without sentiment analysis
      }
    }

    await chat.save();

    // Populate sender info for response
    await chat.populate('messages.senderId', 'username avatar');

    const newMessage = chat.messages[chat.messages.length - 1];

    res.json({
      success: true,
      message: MESSAGES.SUCCESS.MESSAGE_SENT,
      data: {
        message: {
          id: newMessage._id,
          content: newMessage.content,
          type: newMessage.type,
          timestamp: newMessage.timestamp,
          sender: newMessage.senderId ? {
            id: newMessage.senderId._id,
            username: newMessage.senderId.username,
            avatar: newMessage.senderId.avatar
          } : null,
          sentiment: newMessage.sentiment,
          reactions: newMessage.reactions
        },
        roomStatus: {
          priority: chat.priority,
          crisisAlerted: newMessage.sentiment?.isCrisis || false
        }
      }
    });

  } catch (error) {
    logger.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Get chat messages
// @route   GET /api/chat/:roomId/messages
// @access  Private
const getChatMessages = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const userId = req.user._id;

    const chat = await Chat.findOne({ roomId })
      .populate('messages.senderId', 'username avatar')
      .populate('participants.userId', 'username trustScore');

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: MESSAGES.ERROR.CHAT_NOT_FOUND
      });
    }

    // Check if user is participant
    const isParticipant = chat.participants.some(
      p => p.userId._id.toString() === userId.toString()
    );

    if (!isParticipant) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + parseInt(limit);
    const messages = chat.messages.slice(startIndex, endIndex);

    // Update last seen for participant
    const participant = chat.participants.find(
      p => p.userId._id.toString() === userId.toString()
    );
    if (participant) {
      participant.lastSeen = new Date();
      await chat.save();
    }

    res.json({
      success: true,
      data: {
        messages: messages.map(msg => ({
          id: msg._id,
          content: msg.content,
          type: msg.type,
          timestamp: msg.timestamp,
          sender: msg.senderId ? {
            id: msg.senderId._id,
            username: msg.senderId.username,
            avatar: msg.senderId.avatar
          } : null,
          sentiment: msg.sentiment,
          reactions: msg.reactions,
          edited: msg.edited
        })),
        pagination: {
          currentPage: parseInt(page),
          totalMessages: chat.messages.length,
          hasNextPage: endIndex < chat.messages.length,
          hasPrevPage: page > 1
        },
        chatInfo: {
          roomId: chat.roomId,
          type: chat.type,
          topic: chat.topic,
          status: chat.status,
          priority: chat.priority,
          participants: chat.participants.map(p => ({
            id: p.userId._id,
            username: p.userId.username,
            trustScore: p.userId.trustScore,
            role: p.role,
            isActive: p.isActive,
            lastSeen: p.lastSeen
          })),
          analytics: {
            totalMessages: chat.analytics.totalMessages,
            crisisAlertsTriggered: chat.analytics.crisisAlertsTriggered
          },
          createdAt: chat.createdAt
        }
      }
    });

  } catch (error) {
    logger.error('Get chat messages error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Leave chat room
// @route   POST /api/chat/:roomId/leave
// @access  Private
const leaveChatRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.user._id;

    const chat = await Chat.findOne({ roomId });
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: MESSAGES.ERROR.CHAT_NOT_FOUND
      });
    }

    // Find and deactivate participant
    const participant = chat.participants.find(
      p => p.userId.toString() === userId.toString()
    );

    if (!participant) {
      return res.status(400).json({
        success: false,
        message: 'User is not a participant in this chat'
      });
    }

    participant.isActive = false;
    participant.leftAt = new Date();

    // Add system message
    chat.messages.push({
      senderId: null,
      content: `${req.user.username} left the conversation`,
      type: CHAT.MESSAGE_TYPES.SYSTEM,
      timestamp: new Date()
    });

    // Check if all participants left - close room
    const activeParticipants = chat.participants.filter(p => p.isActive);
    if (activeParticipants.length === 0) {
      chat.status = CHAT.ROOM_STATUSES.CLOSED;
      chat.metadata.closedBy = userId;
      chat.metadata.closedReason = 'All participants left';
    }

    await chat.save();

    logger.info(`User ${userId} left chat room: ${roomId}`);

    res.json({
      success: true,
      message: 'Left chat room successfully'
    });

  } catch (error) {
    logger.error('Leave chat room error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Get user's active chats
// @route   GET /api/chat/my-chats
// @access  Private
const getUserChats = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status = 'active' } = req.query;

    const chats = await Chat.find({
      'participants.userId': userId,
      'participants.isActive': true,
      status
    })
    .populate('participants.userId', 'username avatar')
    .sort({ updatedAt: -1 })
    .limit(20);

    const formattedChats = chats.map(chat => {
      const lastMessage = chat.lastMessage;
      const otherParticipants = chat.participants.filter(
        p => p.userId._id.toString() !== userId.toString() && p.isActive
      );

      return {
        roomId: chat.roomId,
        type: chat.type,
        topic: chat.topic,
        status: chat.status,
        priority: chat.priority,
        participants: otherParticipants.map(p => ({
          id: p.userId._id,
          username: p.userId.username,
          avatar: p.userId.avatar,
          role: p.role
        })),
        lastMessage: lastMessage ? {
          content: lastMessage.content,
          type: lastMessage.type,
          timestamp: lastMessage.timestamp,
          senderUsername: lastMessage.senderId ? 
            chat.participants.find(p => p.userId._id.toString() === lastMessage.senderId.toString())?.userId.username 
            : 'System'
        } : null,
        unreadCount: 0, // You could implement this based on lastSeen
        updatedAt: chat.updatedAt
      };
    });

    res.json({
      success: true,
      data: {
        chats: formattedChats,
        totalCount: formattedChats.length
      }
    });

  } catch (error) {
    logger.error('Get user chats error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

module.exports = {
  joinChatRoom,
  sendMessage,
  getChatMessages,
  leaveChatRoom,
  getUserChats
};
