const { validationResult } = require('express-validator');
const User = require('../models/User');
const Chat = require('../models/Chat');
const MoodEntry = require('../models/MoodEntry');
const logger = require('../utils/logger');
const { MESSAGES } = require('../config/constants');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: MESSAGES.ERROR.VALIDATION_ERROR,
        errors: errors.array()
      });
    }

    const userId = req.user._id;
    const updateData = req.body;
    
    // Remove fields that shouldn't be updated directly
    delete updateData.password;
    delete updateData.email;
    delete updateData.trustScore;
    delete updateData.role;
    delete updateData.stats;
    delete updateData.flags;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: MESSAGES.ERROR.USER_NOT_FOUND
      });
    }

    logger.info(`Profile updated for user: ${userId}`);

    res.json({
      success: true,
      message: MESSAGES.SUCCESS.USER_UPDATED,
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar,
          trustScore: user.trustScore,
          role: user.role,
          isVerified: user.isVerified,
          reputationLevel: user.reputationLevel,
          status: user.status,
          lastActive: user.lastActive,
          preferences: user.preferences,
          stats: user.stats
        }
      }
    });

  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Get user dashboard data
// @route   GET /api/users/dashboard
// @access  Private
const getUserDashboard = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: MESSAGES.ERROR.USER_NOT_FOUND
      });
    }

    // Get recent mood entries (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentMoodEntries = await MoodEntry.find({
      userId,
      createdAt: { $gte: sevenDaysAgo }
    }).sort({ createdAt: -1 }).limit(7);

    // Get active chats
    const activeChats = await Chat.find({
      'participants.userId': userId,
      'participants.isActive': true,
      status: 'active'
    })
    .populate('participants.userId', 'username avatar')
    .sort({ updatedAt: -1 })
    .limit(5);

    // Calculate mood trend
    let moodTrend = 'stable';
    if (recentMoodEntries.length >= 2) {
      const recent = recentMoodEntries.slice(0, 3).reduce((sum, entry) => sum + entry.moodScore, 0) / Math.min(3, recentMoodEntries.length);
      const older = recentMoodEntries.slice(-3).reduce((sum, entry) => sum + entry.moodScore, 0) / Math.min(3, recentMoodEntries.slice(-3).length);
      
      if (recent > older + 1) moodTrend = 'improving';
      else if (recent < older - 1) moodTrend = 'declining';
    }

    // Get weekly mood average
    const weeklyAverage = recentMoodEntries.length > 0 
      ? recentMoodEntries.reduce((sum, entry) => sum + entry.moodScore, 0) / recentMoodEntries.length
      : 0;

    // Get crisis interventions count (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const crisisChats = await Chat.countDocuments({
      'participants.userId': userId,
      'analytics.crisisAlertsTriggered': { $gt: 0 },
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Format active chats
    const formattedChats = activeChats.map(chat => {
      const otherParticipants = chat.participants.filter(
        p => p.userId._id.toString() !== userId.toString() && p.isActive
      );
      const lastMessage = chat.lastMessage;

      return {
        roomId: chat.roomId,
        topic: chat.topic,
        type: chat.type,
        participants: otherParticipants.map(p => ({
          username: p.userId.username,
          avatar: p.userId.avatar
        })),
        lastMessage: lastMessage ? {
          content: lastMessage.content.substring(0, 100),
          timestamp: lastMessage.timestamp
        } : null,
        updatedAt: chat.updatedAt
      };
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          username: user.username,
          trustScore: user.trustScore,
          reputationLevel: user.reputationLevel,
          avatar: user.avatar,
          stats: user.stats
        },
        moodData: {
          recentEntries: recentMoodEntries.map(entry => ({
            id: entry._id,
            moodScore: entry.moodScore,
            emotions: entry.emotions,
            createdAt: entry.createdAt
          })),
          weeklyAverage: Math.round(weeklyAverage * 10) / 10,
          trend: moodTrend,
          totalEntries: user.stats.moodEntriesCount || 0
        },
        chatData: {
          activeChats: formattedChats,
          totalSessions: user.stats.totalSessions,
          helpfulVotes: user.stats.helpfulVotes,
          crisisInterventions: crisisChats
        },
        insights: [
          {
            type: 'mood',
            title: 'Mood Tracking Streak',
            value: `${recentMoodEntries.length}/7 days`,
            trend: recentMoodEntries.length >= 5 ? 'positive' : 'neutral',
            description: 'Keep tracking your mood daily for better insights'
          },
          {
            type: 'social',
            title: 'Peer Interactions',
            value: user.stats.totalSessions,
            trend: user.stats.totalSessions > 5 ? 'positive' : 'neutral',
            description: 'Active participation in peer support sessions'
          },
          {
            type: 'impact',
            title: 'Community Impact',
            value: user.stats.helpfulVotes,
            trend: user.stats.helpfulVotes > 10 ? 'positive' : 'neutral',
            description: 'Number of times you\'ve helped others'
          }
        ],
        recommendations: [
          {
            type: 'mood',
            title: 'Daily Mood Check-in',
            description: 'Track your mood daily to identify patterns',
            action: 'Log Mood',
            priority: recentMoodEntries.length < 3 ? 'high' : 'low'
          },
          {
            type: 'social',
            title: 'Peer Support Session',
            description: 'Connect with others who understand your journey',
            action: 'Start Chat',
            priority: activeChats.length === 0 ? 'medium' : 'low'
          },
          {
            type: 'wellness',
            title: 'Mindfulness Practice',
            description: 'Take a few minutes for mindfulness exercises',
            action: 'Learn More',
            priority: 'medium'
          }
        ]
      }
    });

  } catch (error) {
    logger.error('Get user dashboard error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Get user stats
// @route   GET /api/users/stats
// @access  Private
const getUserStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const { period = 'month' } = req.query;

    // Calculate date range
    const now = new Date();
    let fromDate;

    switch (period) {
      case 'week':
        fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        fromDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'quarter':
        fromDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        fromDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        fromDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // Get chat statistics
    const chatStats = await Chat.aggregate([
      {
        $match: {
          'participants.userId': userId,
          createdAt: { $gte: fromDate }
        }
      },
      {
        $group: {
          _id: null,
          totalChats: { $sum: 1 },
          totalMessages: { $sum: '$analytics.totalMessages' },
          crisisInterventions: { $sum: '$analytics.crisisAlertsTriggered' },
          averageSessionDuration: { $avg: { 
            $divide: [
              { $subtract: ['$updatedAt', '$createdAt'] }, 
              1000 * 60 // Convert to minutes
            ]
          }}
        }
      }
    ]);

    // Get mood statistics
    const moodStats = await MoodEntry.aggregate([
      {
        $match: {
          userId,
          createdAt: { $gte: fromDate }
        }
      },
      {
        $group: {
          _id: null,
          totalEntries: { $sum: 1 },
          averageMood: { $avg: '$moodScore' },
          highestMood: { $max: '$moodScore' },
          lowestMood: { $min: '$moodScore' },
          moodVariance: { $stdDevPop: '$moodScore' }
        }
      }
    ]);

    // Get emotion frequency
    const emotionStats = await MoodEntry.aggregate([
      {
        $match: {
          userId,
          createdAt: { $gte: fromDate }
        }
      },
      { $unwind: '$emotions' },
      {
        $group: {
          _id: '$emotions',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    // Get activity by day of week
    const activityByDay = await Chat.aggregate([
      {
        $match: {
          'participants.userId': userId,
          createdAt: { $gte: fromDate }
        }
      },
      {
        $group: {
          _id: { $dayOfWeek: '$createdAt' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const formattedActivityByDay = dayNames.map((day, index) => {
      const dayData = activityByDay.find(item => item._id === index + 1);
      return {
        day,
        count: dayData ? dayData.count : 0
      };
    });

    res.json({
      success: true,
      data: {
        period,
        dateRange: {
          from: fromDate,
          to: now
        },
        chatStatistics: chatStats[0] || {
          totalChats: 0,
          totalMessages: 0,
          crisisInterventions: 0,
          averageSessionDuration: 0
        },
        moodStatistics: moodStats[0] || {
          totalEntries: 0,
          averageMood: 0,
          highestMood: 0,
          lowestMood: 0,
          moodVariance: 0
        },
        topEmotions: emotionStats.map(item => ({
          emotion: item._id,
          count: item.count
        })),
        activityPattern: formattedActivityByDay,
        insights: {
          mostActiveDay: formattedActivityByDay.reduce((max, current) => 
            current.count > max.count ? current : max, 
            { day: 'None', count: 0 }
          ).day,
          moodStability: moodStats[0] && moodStats[0].moodVariance < 1.5 ? 'stable' : 
                         moodStats[0] && moodStats[0].moodVariance > 2.5 ? 'variable' : 'moderate',
          helpfulnessLevel: req.user.stats.helpfulVotes > 20 ? 'high' :
                           req.user.stats.helpfulVotes > 10 ? 'medium' : 'growing'
        }
      }
    });

  } catch (error) {
    logger.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Update user preferences
// @route   PUT /api/users/preferences
// @access  Private
const updateUserPreferences = async (req, res) => {
  try {
    const userId = req.user._id;
    const { preferences } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { preferences: { ...req.user.preferences, ...preferences } } },
      { new: true, runValidators: true }
    );

    logger.info(`Preferences updated for user: ${userId}`);

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: {
        preferences: user.preferences
      }
    });

  } catch (error) {
    logger.error('Update preferences error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Get user activity feed
// @route   GET /api/users/activity
// @access  Private
const getUserActivity = async (req, res) => {
  try {
    const userId = req.user._id;
    const { page = 1, limit = 20 } = req.query;

    // This would typically aggregate activities from various collections
    // For now, we'll get recent chats and mood entries

    const recentChats = await Chat.find({
      'participants.userId': userId,
      'participants.isActive': true
    })
    .sort({ updatedAt: -1 })
    .limit(10)
    .populate('participants.userId', 'username');

    const recentMoods = await MoodEntry.find({ userId })
    .sort({ createdAt: -1 })
    .limit(10);

    // Combine and sort activities
    const activities = [
      ...recentChats.map(chat => ({
        type: 'chat',
        id: chat._id,
        title: `Chat session about ${chat.topic}`,
        description: `Participated in ${chat.type.replace('_', ' ')} session`,
        timestamp: chat.updatedAt,
        data: {
          roomId: chat.roomId,
          topic: chat.topic,
          participantCount: chat.participants.length
        }
      })),
      ...recentMoods.map(mood => ({
        type: 'mood',
        id: mood._id,
        title: 'Mood logged',
        description: `Mood score: ${mood.moodScore}/10 ${mood.emotions.length > 0 ? `(${mood.emotions.join(', ')})` : ''}`,
        timestamp: mood.createdAt,
        data: {
          moodScore: mood.moodScore,
          emotions: mood.emotions
        }
      }))
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Apply pagination
    const skip = (page - 1) * limit;
    const paginatedActivities = activities.slice(skip, skip + parseInt(limit));

    res.json({
      success: true,
      data: {
        activities: paginatedActivities,
        pagination: {
          currentPage: parseInt(page),
          totalActivities: activities.length,
          hasNextPage: skip + parseInt(limit) < activities.length,
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    logger.error('Get user activity error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

module.exports = {
  updateProfile,
  getUserDashboard,
  getUserStats,
  updateUserPreferences,
  getUserActivity
};
