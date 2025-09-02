const express = require('express');
const {
  getPlatformAnalytics,
  getCrisisAnalytics,
  getEngagementAnalytics
} = require('../controllers/analyticsController');
const {
  validateAnalyticsQuery
} = require('../middleware/validation');
const {
  adminLimiter
} = require('../middleware/rateLimiter');
const { auth, authorize, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../config/constants');

const router = express.Router();

// @route   GET /api/analytics/platform
// @desc    Get platform-wide analytics
// @access  Private (Admin)
router.get('/platform', 
  auth, 
  authorize('admin'), 
  adminLimiter,
  validateAnalyticsQuery, 
  getPlatformAnalytics
);

// @route   GET /api/analytics/crisis
// @desc    Get crisis detection analytics
// @access  Private (Admin/Moderator)
router.get('/crisis', 
  auth, 
  requirePermission(PERMISSIONS.ACCESS_ANALYTICS),
  adminLimiter,
  validateAnalyticsQuery, 
  getCrisisAnalytics
);

// @route   GET /api/analytics/engagement
// @desc    Get user engagement analytics
// @access  Private (Admin)
router.get('/engagement', 
  auth, 
  authorize('admin'),
  adminLimiter,
  validateAnalyticsQuery, 
  getEngagementAnalytics
);

// @route   GET /api/analytics/realtime
// @desc    Get real-time platform metrics
// @access  Private (Admin/Moderator)
router.get('/realtime', 
  auth, 
  requirePermission(PERMISSIONS.ACCESS_ANALYTICS),
  async (req, res) => {
    try {
      const User = require('../models/User');
      const Chat = require('../models/Chat');
      const CrisisAlert = require('../models/CrisisAlert');
      
      // Get real-time metrics
      const [
        onlineUsers,
        activeChats,
        activeCrisisAlerts,
        todayRegistrations
      ] = await Promise.all([
        User.countDocuments({ 
          status: { $in: ['online', 'away'] },
          lastActive: { $gte: new Date(Date.now() - 15 * 60 * 1000) } // 15 minutes
        }),
        Chat.countDocuments({ 
          status: 'active',
          'participants.isActive': true
        }),
        CrisisAlert.countDocuments({ 
          status: { $in: ['active', 'in_progress'] }
        }),
        User.countDocuments({
          createdAt: { $gte: new Date().setHours(0, 0, 0, 0) }
        })
      ]);
      
      res.json({
        success: true,
        data: {
          timestamp: new Date(),
          metrics: {
            onlineUsers,
            activeChats,
            activeCrisisAlerts,
            todayRegistrations
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error fetching real-time analytics'
      });
    }
  }
);

// @route   GET /api/analytics/reports/:type
// @desc    Generate specific analytics reports
// @access  Private (Admin)
router.get('/reports/:type', 
  auth, 
  authorize('admin'),
  validateAnalyticsQuery,
  async (req, res) => {
    try {
      const { type } = req.params;
      const { startDate, endDate, format = 'json' } = req.query;
      
      let data = {};
      
      switch (type) {
        case 'user-growth':
          const User = require('../models/User');
          data = await User.aggregate([
            {
              $match: {
                createdAt: {
                  $gte: new Date(startDate),
                  $lte: new Date(endDate)
                }
              }
            },
            {
              $group: {
                _id: {
                  year: { $year: '$createdAt' },
                  month: { $month: '$createdAt' },
                  day: { $dayOfMonth: '$createdAt' }
                },
                newUsers: { $sum: 1 }
              }
            },
            { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
          ]);
          break;
          
        case 'session-quality':
          const SupportSession = require('../models/SupportSession');
          data = await SupportSession.aggregate([
            {
              $match: {
                startTime: {
                  $gte: new Date(startDate),
                  $lte: new Date(endDate)
                }
              }
            },
            {
              $group: {
                _id: '$topic',
                averageRating: { $avg: '$outcomes.seekerSatisfaction' },
                totalSessions: { $sum: 1 },
                completionRate: {
                  $avg: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                }
              }
            }
          ]);
          break;
          
        case 'crisis-trends':
          const CrisisAlert = require('../models/CrisisAlert');
          data = await CrisisAlert.aggregate([
            {
              $match: {
                createdAt: {
                  $gte: new Date(startDate),
                  $lte: new Date(endDate)
                }
              }
            },
            {
              $group: {
                _id: {
                  hour: { $hour: '$createdAt' },
                  dayOfWeek: { $dayOfWeek: '$createdAt' }
                },
                count: { $sum: 1 },
                avgSeverity: { $avg: { 
                  $switch: {
                    branches: [
                      { case: { $eq: ['$severity', 'low'] }, then: 1 },
                      { case: { $eq: ['$severity', 'medium'] }, then: 2 },
                      { case: { $eq: ['$severity', 'high'] }, then: 3 },
                      { case: { $eq: ['$severity', 'critical'] }, then: 4 }
                    ],
                    default: 0
                  }
                }}
              }
            }
          ]);
          break;
          
        default:
          return res.status(400).json({
            success: false,
            message: 'Invalid report type'
          });
      }
      
      if (format === 'csv') {
        // Convert to CSV format
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${type}-report.csv"`);
        
        // Simple CSV conversion (would need proper CSV library in production)
        const csvData = data.map(row => Object.values(row).join(',')).join('\n');
        res.send(csvData);
      } else {
        res.json({
          success: true,
          data: {
            reportType: type,
            generatedAt: new Date(),
            data
          }
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Error generating report'
      });
    }
  }
);

module.exports = router;
