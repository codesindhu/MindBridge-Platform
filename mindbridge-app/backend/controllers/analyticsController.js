const User = require('../models/User');
const Chat = require('../models/Chat');
const MoodEntry = require('../models/MoodEntry');
const logger = require('../utils/logger');
const { MESSAGES } = require('../config/constants');

// @desc    Get platform analytics (Admin only)
// @route   GET /api/analytics/platform
// @access  Private (Admin)
const getPlatformAnalytics = async (req, res) => {
  try {
    const { period = 'month', startDate, endDate } = req.query;

    // Calculate date range
    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        createdAt: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    } else {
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
      dateFilter = { createdAt: { $gte: fromDate } };
    }

    // User statistics
    const userStats = await User.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          new: [
            { $match: dateFilter },
            { $count: 'count' }
          ],
          active: [
            {
              $match: {
                lastActive: {
                  $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                }
              }
            },
            { $count: 'count' }
          ],
          byRole: [
            {
              $group: {
                _id: '$role',
                count: { $sum: 1 }
              }
            }
          ],
          trustScoreDistribution: [
            {
              $bucket: {
                groupBy: '$trustScore',
                boundaries: [0, 20, 40, 60, 80, 100],
                default: 'other',
                output: {
                  count: { $sum: 1 },
                  averageScore: { $avg: '$trustScore' }
                }
              }
            }
          ]
        }
      }
    ]);

    // Chat statistics
    const chatStats = await Chat.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          period: [
            { $match: dateFilter },
            { $count: 'count' }
          ],
          byTopic: [
            { $match: dateFilter },
            {
              $group: {
                _id: '$topic',
                count: { $sum: 1 },
                avgMessages: { $avg: '$analytics.totalMessages' }
              }
            },
            { $sort: { count: -1 } }
          ],
          byStatus: [
            { $match: dateFilter },
            {
              $group: {
                _id: '$status',
                count: { $sum: 1 }
              }
            }
          ],
          crisisStats: [
            { $match: dateFilter },
            {
              $group: {
                _id: null,
                totalCrisisAlerts: { $sum: '$analytics.crisisAlertsTriggered' },
                chatsWithCrisis: {
                  $sum: {
                    $cond: [{ $gt: ['$analytics.crisisAlertsTriggered', 0] }, 1, 0]
                  }
                },
                averageResponseTime: { $avg: '$analytics.averageResponseTime' }
              }
            }
          ],
          messageStats: [
            { $match: dateFilter },
            {
              $group: {
                _id: null,
                totalMessages: { $sum: '$analytics.totalMessages' },
                averageMessagesPerChat: { $avg: '$analytics.totalMessages' }
              }
            }
          ]
        }
      }
    ]);

    // Mood statistics
    const moodStats = await MoodEntry.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          period: [
            { $match: dateFilter },
            { $count: 'count' }
          ],
          moodDistribution: [
            { $match: dateFilter },
            {
              $bucket: {
                groupBy: '$moodScore',
                boundaries: [1, 3, 5, 7, 9, 10],
                default: 10,
                output: {
                  count: { $sum: 1 }
                }
              }
            }
          ],
          averageMoodByMonth: [
            { $match: dateFilter },
            {
              $group: {
                _id: {
                  year: { $year: '$createdAt' },
                  month: { $month: '$createdAt' }
                },
                averageMood: { $avg: '$moodScore' },
                entryCount: { $sum: 1 }
              }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
          ],
          topEmotions: [
            { $match: dateFilter },
            { $unwind: '$emotions' },
            {
              $group: {
                _id: '$emotions',
                count: { $sum: 1 }
              }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
          ],
          topTriggers: [
            { $match: dateFilter },
            { $unwind: '$triggers' },
            {
              $group: {
                _id: '$triggers',
                count: { $sum: 1 }
              }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
          ]
        }
      }
    ]);

    // Activity trends (daily activity over the period)
    const activityTrends = await Chat.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          chatCount: { $sum: 1 },
          messageCount: { $sum: '$analytics.totalMessages' },
          crisisCount: { $sum: '$analytics.crisisAlertsTriggered' }
        }
      },
      {
        $project: {
          date: {
            $dateFromParts: {
              year: '$_id.year',
              month: '$_id.month',
              day: '$_id.day'
            }
          },
          chatCount: 1,
          messageCount: 1,
          crisisCount: 1
        }
      },
      { $sort: { date: 1 } }
    ]);

    res.json({
      success: true,
      data: {
        period,
        dateRange: dateFilter.createdAt ? {
          from: dateFilter.createdAt.$gte,
          to: dateFilter.createdAt.$lte || new Date()
        } : null,
        userAnalytics: {
          totalUsers: userStats[0].total[0]?.count || 0,
          newUsers: userStats[0].new[0]?.count || 0,
          activeUsers: userStats[0].active[0]?.count || 0,
          usersByRole: userStats[0].byRole,
          trustScoreDistribution: userStats[0].trustScoreDistribution
        },
        chatAnalytics: {
          totalChats: chatStats[0].total[0]?.count || 0,
          chatsThisPeriod: chatStats[0].period[0]?.count || 0,
          chatsByTopic: chatStats[0].byTopic,
          chatsByStatus: chatStats[0].byStatus,
          crisisMetrics: chatStats[0].crisisStats[0] || {
            totalCrisisAlerts: 0,
            chatsWithCrisis: 0,
            averageResponseTime: 0
          },
          messageMetrics: chatStats[0].messageStats[0] || {
            totalMessages: 0,
            averageMessagesPerChat: 0
          }
        },
        moodAnalytics: {
          totalMoodEntries: moodStats[0].total[0]?.count || 0,
          entriesThisPeriod: moodStats[0].period[0]?.count || 0,
          moodDistribution: moodStats[0].moodDistribution,
          moodTrends: moodStats[0].averageMoodByMonth,
          topEmotions: moodStats[0].topEmotions,
          topTriggers: moodStats[0].topTriggers
        },
        activityTrends: activityTrends,
        kpis: {
          userGrowthRate: userStats[0].new[0]?.count || 0, // This period vs last period comparison would be more complex
          chatEngagementRate: ((chatStats[0].messageStats[0]?.averageMessagesPerChat || 0) / 10) * 100,
          crisisResponseRate: chatStats[0].crisisStats[0]?.chatsWithCrisis > 0 ? 
            (chatStats[0].crisisStats[0].chatsWithCrisis / (chatStats[0].period[0]?.count || 1)) * 100 : 0,
          avgMoodScore: moodStats[0].averageMoodByMonth.length > 0 ?
            moodStats[0].averageMoodByMonth.reduce((sum, item) => sum + item.averageMood, 0) / moodStats[0].averageMoodByMonth.length : 0,
          platformSafetyScore: 95.5 // This would be calculated based on moderation actions, reports, etc.
        }
      }
    });

  } catch (error) {
    logger.error('Get platform analytics error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Get crisis analytics (Admin/Moderator)
// @route   GET /api/analytics/crisis
// @access  Private (Admin/Moderator)
const getCrisisAnalytics = async (req, res) => {
  try {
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
      default:
        fromDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const dateFilter = { createdAt: { $gte: fromDate } };

    // Crisis detection analytics
    const crisisAnalytics = await Chat.aggregate([
      {
        $match: {
          ...dateFilter,
          'analytics.crisisAlertsTriggered': { $gt: 0 }
        }
      },
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                totalCrisisChats: { $sum: 1 },
                totalCrisisAlerts: { $sum: '$analytics.crisisAlertsTriggered' },
                avgResponseTime: { $avg: '$analytics.averageResponseTime' },
                criticalChats: {
                  $sum: { $cond: [{ $eq: ['$priority', 'critical'] }, 1, 0] }
                }
              }
            }
          ],
          byTopic: [
            {
              $group: {
                _id: '$topic',
                crisisCount: { $sum: '$analytics.crisisAlertsTriggered' },
                chatCount: { $sum: 1 }
              }
            },
            { $sort: { crisisCount: -1 } }
          ],
          byTimeOfDay: [
            {
              $group: {
                _id: { $hour: '$createdAt' },
                count: { $sum: '$analytics.crisisAlertsTriggered' }
              }
            },
            { $sort: { _id: 1 } }
          ],
          byDayOfWeek: [
            {
              $group: {
                _id: { $dayOfWeek: '$createdAt' },
                count: { $sum: '$analytics.crisisAlertsTriggered' }
              }
            },
            { $sort: { _id: 1 } }
          ],
          trends: [
            {
              $group: {
                _id: {
                  year: { $year: '$createdAt' },
                  month: { $month: '$createdAt' },
                  day: { $dayOfMonth: '$createdAt' }
                },
                crisisCount: { $sum: '$analytics.crisisAlertsTriggered' }
              }
            },
            {
              $project: {
                date: {
                  $dateFromParts: {
                    year: '$_id.year',
                    month: '$_id.month',
                    day: '$_id.day'
                  }
                },
                crisisCount: 1
              }
            },
            { $sort: { date: 1 } }
          ]
        }
      }
    ]);

    // Crisis sentiment analysis
    const sentimentAnalytics = await Chat.aggregate([
      {
        $match: {
          ...dateFilter,
          'messages.sentiment.isCrisis': true
        }
      },
      { $unwind: '$messages' },
      {
        $match: {
          'messages.sentiment.isCrisis': true
        }
      },
      {
        $group: {
          _id: null,
          avgCrisisScore: { $avg: '$messages.sentiment.crisisScore' },
          avgSentimentScore: { $avg: '$messages.sentiment.score' },
          totalCrisisMessages: { $sum: 1 },
          crisisScoreDistribution: {
            $push: '$messages.sentiment.crisisScore'
          }
        }
      }
    ]);

    // Format time of day data
    const timeOfDayData = Array(24).fill(0);
    if (crisisAnalytics[0].byTimeOfDay) {
      crisisAnalytics[0].byTimeOfDay.forEach(item => {
        timeOfDayData[item._id] = item.count;
      });
    }

    // Format day of week data
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeekData = dayNames.map((day, index) => {
      const dayData = crisisAnalytics[0].byDayOfWeek?.find(item => item._id === index + 1);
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
        summary: crisisAnalytics[0].summary[0] || {
          totalCrisisChats: 0,
          totalCrisisAlerts: 0,
          avgResponseTime: 0,
          criticalChats: 0
        },
        topicBreakdown: crisisAnalytics[0].byTopic || [],
        patterns: {
          hourlyDistribution: timeOfDayData.map((count, hour) => ({
            hour,
            count,
            label: `${hour.toString().padStart(2, '0')}:00`
          })),
          weeklyDistribution: dayOfWeekData,
          peakHours: {
            highest: timeOfDayData.indexOf(Math.max(...timeOfDayData)),
            lowest: timeOfDayData.indexOf(Math.min(...timeOfDayData))
          }
        },
        trends: crisisAnalytics[0].trends || [],
        sentimentAnalysis: sentimentAnalytics[0] || {
          avgCrisisScore: 0,
          avgSentimentScore: 0,
          totalCrisisMessages: 0
        },
        recommendations: [
          {
            type: 'staffing',
            title: 'Peak Hour Coverage',
            description: `Ensure adequate moderator coverage during peak crisis hours (${timeOfDayData.indexOf(Math.max(...timeOfDayData))}:00)`,
            priority: 'high'
          },
          {
            type: 'training',
            title: 'Topic-Specific Training',
            description: 'Focus crisis intervention training on highest-risk topics',
            priority: 'medium'
          },
          {
            type: 'automation',
            title: 'Response Time Improvement',
            description: 'Implement automated crisis detection alerts to reduce response time',
            priority: 'high'
          }
        ]
      }
    });

  } catch (error) {
    logger.error('Get crisis analytics error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Get user engagement analytics
// @route   GET /api/analytics/engagement
// @access  Private (Admin)
const getEngagementAnalytics = async (req, res) => {
  try {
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
      default:
        fromDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    // User engagement metrics
    const engagementMetrics = await User.aggregate([
      {
        $facet: {
          activityLevels: [
            {
              $bucket: {
                groupBy: '$stats.totalSessions',
                boundaries: [0, 1, 5, 15, 50, 1000],
                default: 'high',
                output: {
                  count: { $sum: 1 },
                  avgTrustScore: { $avg: '$trustScore' }
                }
              }
            }
          ],
          retentionCohorts: [
            {
              $group: {
                _id: {
                  year: { $year: '$createdAt' },
                  month: { $month: '$createdAt' }
                },
                newUsers: { $sum: 1 },
                activeUsers: {
                  $sum: {
                    $cond: [
                      {
                        $gte: [
                          '$lastActive',
                          new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                        ]
                      },
                      1,
                      0
                    ]
                  }
                }
              }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
          ],
          trustScoreProgression: [
            {
              $match: {
                createdAt: { $gte: fromDate }
              }
            },
            {
              $bucket: {
                groupBy: '$trustScore',
                boundaries: [0, 20, 40, 60, 80, 100],
                output: {
                  count: { $sum: 1 },
                  avgSessions: { $avg: '$stats.totalSessions' },
                  avgHelpfulVotes: { $avg: '$stats.helpfulVotes' }
                }
              }
            }
          ]
        }
      }
    ]);

    // Session duration and frequency analytics
    const sessionAnalytics = await Chat.aggregate([
      {
        $match: {
          createdAt: { $gte: fromDate }
        }
      },
      {
        $group: {
          _id: null,
          avgSessionDuration: {
            $avg: {
              $divide: [
                { $subtract: ['$updatedAt', '$createdAt'] },
                1000 * 60 // Convert to minutes
              ]
            }
          },
          totalSessions: { $sum: 1 },
          avgMessagesPerSession: { $avg: '$analytics.totalMessages' },
          completionRate: {
            $avg: {
              $cond: [{ $eq: ['$status', 'closed'] }, 1, 0]
            }
          }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        period,
        dateRange: {
          from: fromDate,
          to: now
        },
        userEngagement: {
          activitySegments: engagementMetrics[0].activityLevels.map((segment, index) => {
            const labels = ['New (0)', 'Low (1-4)', 'Medium (5-14)', 'High (15-49)', 'Very High (50+)'];
            return {
              segment: labels[index] || 'High',
              userCount: segment.count,
              avgTrustScore: Math.round(segment.avgTrustScore * 10) / 10
            };
          }),
          retentionTrends: engagementMetrics[0].retentionCohorts.map(cohort => ({
            month: `${cohort._id.year}-${cohort._id.month.toString().padStart(2, '0')}`,
            newUsers: cohort.newUsers,
            activeUsers: cohort.activeUsers,
            retentionRate: cohort.newUsers > 0 ? (cohort.activeUsers / cohort.newUsers * 100).toFixed(1) : 0
          })),
          trustScoreProgression: engagementMetrics[0].trustScoreProgression
        },
        sessionMetrics: sessionAnalytics[0] || {
          avgSessionDuration: 0,
          totalSessions: 0,
          avgMessagesPerSession: 0,
          completionRate: 0
        },
        insights: {
          highValueUsers: engagementMetrics[0].activityLevels.slice(-2).reduce((sum, segment) => sum + segment.count, 0),
          engagementTrend: 'stable', // This would require time-series comparison
          retentionRate: engagementMetrics[0].retentionCohorts.length > 0 ? 
            engagementMetrics[0].retentionCohorts[engagementMetrics[0].retentionCohorts.length - 1].activeUsers /
            engagementMetrics[0].retentionCohorts[engagementMetrics[0].retentionCohorts.length - 1].newUsers * 100 : 0
        }
      }
    });

  } catch (error) {
    logger.error('Get engagement analytics error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

module.exports = {
  getPlatformAnalytics,
  getCrisisAnalytics,
  getEngagementAnalytics
};
