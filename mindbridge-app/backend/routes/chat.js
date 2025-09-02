const express = require('express');
const {
  joinChatRoom,
  sendMessage,
  getChatMessages,
  leaveChatRoom,
  getUserChats
} = require('../controllers/chatController');
const {
  validateJoinChat,
  validateSendMessage,
  validateChatQuery
} = require('../middleware/validation');
const {
  chatMessageLimiter,
  generalLimiter
} = require('../middleware/rateLimiter');
const { auth, canAccessChat } = require('../middleware/auth');
const { detectCrisis } = require('../middleware/crisisDetection');

const router = express.Router();

// @route   POST /api/chat/join
// @desc    Create or join chat room
// @access  Private
router.post('/join', auth, generalLimiter, validateJoinChat, joinChatRoom);

// @route   POST /api/chat/:roomId/message
// @desc    Send message in chat room
// @access  Private
router.post('/:roomId/message', 
  auth, 
  canAccessChat,
  chatMessageLimiter, 
  validateSendMessage, 
  detectCrisis,
  sendMessage
);

// @route   GET /api/chat/:roomId/messages
// @desc    Get chat messages
// @access  Private
router.get('/:roomId/messages', 
  auth, 
  canAccessChat,
  validateChatQuery, 
  getChatMessages
);

// @route   POST /api/chat/:roomId/leave
// @desc    Leave chat room
// @access  Private
router.post('/:roomId/leave', auth, canAccessChat, leaveChatRoom);

// @route   GET /api/chat/my-chats
// @desc    Get user's active chats
// @access  Private
router.get('/my-chats', auth, validateChatQuery, getUserChats);

// @route   POST /api/chat/:roomId/reaction
// @desc    Add reaction to message
// @access  Private
router.post('/:roomId/reaction', auth, canAccessChat, (req, res) => {
  // Implementation would be added to chatController
  res.json({ success: true, message: 'Reaction added' });
});

// @route   POST /api/chat/:roomId/read
// @desc    Mark messages as read
// @access  Private
router.post('/:roomId/read', auth, canAccessChat, (req, res) => {
  // Implementation would be added to chatController
  res.json({ success: true, message: 'Messages marked as read' });
});

module.exports = router;
