const express = require('express');
const {
  updateProfile,
  getUserDashboard,
  getUserStats,
  updateUserPreferences,
  getUserActivity
} = require('../controllers/userController');
const {
  validateUpdateProfile,
  validateAnalyticsQuery
} = require('../middleware/validation');
const {
  generalLimiter,
  uploadLimiter
} = require('../middleware/rateLimiter');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, generalLimiter, validateUpdateProfile, updateProfile);

// @route   GET /api/users/dashboard
// @desc    Get user dashboard data
// @access  Private
router.get('/dashboard', auth, getUserDashboard);

// @route   GET /api/users/stats
// @desc    Get user statistics
// @access  Private
router.get('/stats', auth, validateAnalyticsQuery, getUserStats);

// @route   PUT /api/users/preferences
// @desc    Update user preferences
// @access  Private
router.put('/preferences', auth, generalLimiter, updateUserPreferences);

// @route   GET /api/users/activity
// @desc    Get user activity feed
// @access  Private
router.get('/activity', auth, getUserActivity);

// @route   POST /api/users/avatar
// @desc    Upload user avatar
// @access  Private
router.post('/avatar', auth, uploadLimiter, async (req, res) => {
  try {
    // Avatar upload implementation would go here
    // This would typically involve:
    // 1. Multer middleware for file upload
    // 2. Image validation and resizing
    // 3. Upload to cloud storage (Cloudinary, AWS S3)
    // 4. Update user avatar URL
    
    res.json({
      success: true,
      message: 'Avatar upload endpoint - implementation needed',
      data: {
        avatarUrl: 'https://example.com/new-avatar.jpg'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Avatar upload failed'
    });
  }
});

// @route   GET /api/users/matches
// @desc    Get potential matches for user
// @access  Private
router.get('/matches', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const matches = await User.findPotentialMatches(req.user._id, 10);
    
    res.json({
      success: true,
      data: {
        matches: matches.map(match => ({
          user: {
            id: match.user._id,
            username: match.user.username,
            avatar: match.user.avatar,
            trustScore: match.user.trustScore,
            reputationLevel: match.user.reputationLevel,
            topics: match.user.preferences.topics
          },
          compatibility: match.compatibility
        }))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error finding matches'
    });
  }
});

// @route   POST /api/users/report
// @desc    Report a user
// @access  Private
router.post('/report', auth, generalLimiter, async (req, res) => {
  try {
    const { reportedUserId, reason, description } = req.body;
    
    // Create user report (would need UserReport model)
    // Update reported user's stats
    const User = require('../models/User');
    await User.findByIdAndUpdate(reportedUserId, {
      $inc: { 'stats.reportedCount': 1 },
      $set: { 'flags.isReported': true }
    });
    
    res.json({
      success: true,
      message: 'User reported successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error reporting user'
    });
  }
});

// @route   GET /api/users/leaderboard
// @desc    Get community leaderboard
// @access  Private
router.get('/leaderboard', auth, async (req, res) => {
  try {
    const User = require('../models/User');
    const { category = 'helpful', limit = 10 } = req.query;
    
    let sortField;
    switch (category) {
      case 'helpful':
        sortField = { 'stats.helpfulVotes': -1 };
        break;
      case 'active':
        sortField = { 'stats.totalSessions': -1 };
        break;
      case 'trusted':
        sortField = { trustScore: -1 };
        break;
      default:
        sortField = { 'stats.helpfulVotes': -1 };
    }
    
    const topUsers = await User.find({
      'flags.isSuspended': false,
      'flags.isBanned': false
    })
    .select('username avatar trustScore stats.helpfulVotes stats.totalSessions')
    .sort(sortField)
    .limit(parseInt(limit));
    
    res.json({
      success: true,
      data: {
        category,
        users: topUsers.map((user, index) => ({
          rank: index + 1,
          id: user._id,
          username: user.username,
          avatar: user.avatar,
          trustScore: user.trustScore,
          stats: {
            helpfulVotes: user.stats.helpfulVotes,
            totalSessions: user.stats.totalSessions
          }
        }))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching leaderboard'
    });
  }
});

// Admin routes
// @route   GET /api/users/admin/all
// @desc    Get all users (Admin only)
// @access  Private (Admin)
router.get('/admin/all', auth, authorize('admin'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status, role } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (role) query.role = role;
    
    const User = require('../models/User');
    const users = await User.find(query)
      .select('-password -security')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    const totalUsers = await User.countDocuments(query);
    
    res.json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalUsers / limit),
          totalUsers,
          hasNextPage: page * limit < totalUsers
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching users'
    });
  }
});

// @route   PUT /api/users/admin/:userId/action
// @desc    Admin action on user (suspend, ban, etc.)
// @access  Private (Admin)
router.put('/admin/:userId/action', auth, authorize('admin'), async (req, res) => {
  try {
    const { userId } = req.params;
    const { action, reason, duration } = req.body;
    
    const User = require('../models/User');
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    switch (action) {
      case 'suspend':
        user.flags.isSuspended = true;
        user.flags.suspensionReason = reason;
        if (duration) {
          user.flags.suspensionExpires = new Date(Date.now() + duration * 24 * 60 * 60 * 1000);
        }
        break;
      case 'unsuspend':
        user.flags.isSuspended = false;
        user.flags.suspensionReason = null;
        user.flags.suspensionExpires = null;
        break;
      case 'ban':
        user.flags.isBanned = true;
        user.flags.banReason = reason;
        user.flags.bannedAt = new Date();
        break;
      case 'unban':
        user.flags.isBanned = false;
        user.flags.banReason = null;
        user.flags.bannedAt = null;
        break;
      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid action'
        });
    }
    
    user.flags.lastReviewedBy = req.user._id;
    user.flags.lastReviewedAt = new Date();
    user.flags.reviewNotes = reason;
    
    await user.save();
    
    res.json({
      success: true,
      message: `User ${action} successfully`,
      data: { user }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error performing admin action'
    });
  }
});

module.exports = router;
