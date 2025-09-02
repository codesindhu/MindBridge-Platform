const { validationResult } = require('express-validator');
const MoodEntry = require('../models/MoodEntry');
const User = require('../models/User');
const logger = require('../utils/logger');
const { MESSAGES, MOOD } = require('../config/constants');

// @desc    Create mood entry
// @route   POST /api/mood
// @access  Private
const createMoodEntry = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: MESSAGES.ERROR.VALIDATION_ERROR,
        errors: errors.array()
      });
    }

    const { moodScore, emotions = [], triggers = [], notes = '' } = req.body;
    const userId = req.user._id;

    // Check if user already logged mood today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const existingEntry = await MoodEntry.findOne({
      userId,
      createdAt: {
        $gte: today,
        $lt: tomorrow
      }
    });

    let moodEntry;

    if (existingEntry) {
      // Update existing entry
      existingEntry.moodScore = moodScore;
      existingEntry.emotions = emotions;
      existingEntry.triggers = triggers;
      existingEntry.notes = notes;
      moodEntry = await existingEntry.save();
    } else {
      // Create new entry
      moodEntry = new MoodEntry({
        userId,
        moodScore,
        emotions,
        triggers,
        notes
      });
      await moodEntry.save();
    }

    // Perform sentiment analysis on notes if provided
    if (notes.trim()) {
      try {
        const { spawn } = require('child_process');
        const path = require('path');

        const analyzeSentiment = () => {
          return new Promise((resolve) => {
            const pythonScript = path.join(__dirname, '../scripts/sentiment.py');
            const python = spawn('python3', [pythonScript, notes]);
            
            let output = '';

            python.stdout.on('data', (data) => {
              output += data.toString();
            });

            python.on('close', (code) => {
              try {
                const result = JSON.parse(output);
                resolve(result);
              } catch (error) {
                resolve({ polarity: 0, label: 'neutral' });
              }
            });

            setTimeout(() => {
              python.kill();
              resolve({ polarity: 0, label: 'neutral' });
            }, 3000);
          });
        };

        const sentimentResult = await analyzeSentiment();
        moodEntry.aiSentiment = {
          score: sentimentResult.polarity,
          label: sentimentResult.label,
          confidence: Math.abs(sentimentResult.polarity)
        };

        await moodEntry.save();

      } catch (error) {
        logger.error('Mood sentiment analysis failed:', error);
      }
    }

    logger.info(`Mood entry created/updated for user ${userId}: ${moodScore}/10`);

    res.json({
      success: true,
      message: MESSAGES.SUCCESS.MOOD_RECORDED,
      data: {
        moodEntry: {
          id: moodEntry._id,
          moodScore: moodEntry.moodScore,
          emotions: moodEntry.emotions,
          triggers: moodEntry.triggers,
          notes: moodEntry.notes,
          aiSentiment: moodEntry.aiSentiment,
          createdAt: moodEntry.createdAt,
          updatedAt: moodEntry.updatedAt
        }
      }
    });

  } catch (error) {
    logger.error('Create mood entry error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Get user's mood entries
// @route   GET /api/mood
// @access  Private
const getMoodEntries = async (req, res) => {
  try {
    const userId = req.user._id;
    const { 
      period = 'month', 
      page = 1, 
      limit = 30,
      startDate,
      endDate
    } = req.query;

    // Build date filter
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

    // Get mood entries with pagination
    const skip = (page - 1) * limit;
    const moodEntries = await MoodEntry.find({
      userId,
      ...dateFilter
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    const totalEntries = await MoodEntry.countDocuments({
      userId,
      ...dateFilter
    });

    // Calculate statistics
    const stats = await MoodEntry.aggregate([
      { $match: { userId, ...dateFilter } },
      {
        $group: {
          _id: null,
          averageMood: { $avg: '$moodScore' },
          highestMood: { $max: '$moodScore' },
          lowestMood: { $min: '$moodScore' },
          totalEntries: { $sum: 1 },
          moodDistribution: {
            $push: '$moodScore'
          }
        }
      }
    ]);

    // Get most common emotions and triggers
    const emotionStats = await MoodEntry.aggregate([
      { $match: { userId, ...dateFilter } },
      { $unwind: '$emotions' },
      {
        $group: {
          _id: '$emotions',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    const triggerStats = await MoodEntry.aggregate([
      { $match: { userId, ...dateFilter } },
      { $unwind: '$triggers' },
      {
        $group: {
          _id: '$triggers',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Format mood distribution for charts
    const moodDistribution = Array(10).fill(0);
    if (stats[0]) {
      stats[0].moodDistribution.forEach(score => {
        moodDistribution[score - 1]++;
      });
    }

    res.json({
      success: true,
      data: {
        entries: moodEntries.map(entry => ({
          id: entry._id,
          moodScore: entry.moodScore,
          emotions: entry.emotions,
          triggers: entry.triggers,
          notes: entry.notes,
          aiSentiment: entry.aiSentiment,
          createdAt: entry.createdAt,
          updatedAt: entry.updatedAt
        })),
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalEntries / limit),
          totalEntries,
          hasNextPage: skip + parseInt(limit) < totalEntries,
          hasPrevPage: page > 1
        },
        statistics: {
          averageMood: stats[0]?.averageMood || 0,
          highestMood: stats[0]?.highestMood || 0,
          lowestMood: stats[0]?.lowestMood || 0,
          totalEntries: stats[0]?.totalEntries || 0,
          moodDistribution,
          topEmotions: emotionStats.map(item => ({
            emotion: item._id,
            count: item.count
          })),
          topTriggers: triggerStats.map(item => ({
            trigger: item._id,
            count: item.count
          }))
        },
        period,
        dateRange: {
          from: dateFilter.createdAt?.$gte || null,
          to: dateFilter.createdAt?.$lte || new Date()
        }
      }
    });

  } catch (error) {
    logger.error('Get mood entries error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Get mood trends/analytics
// @route   GET /api/mood/trends
// @access  Private
const getMoodTrends = async (req, res) => {
  try {
    const userId = req.user._id;
    const { period = 'week', groupBy = 'day' } = req.query;

    // Calculate date range
    const now = new Date();
    let fromDate;
    let groupFormat;

    switch (period) {
      case 'week':
        fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        groupFormat = '%Y-%m-%d';
        break;
      case 'month':
        fromDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        groupFormat = '%Y-%m-%d';
        break;
      case 'quarter':
        fromDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        groupFormat = groupBy === 'week' ? '%Y-%U' : '%Y-%m-%d';
        break;
      case 'year':
        fromDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        groupFormat = '%Y-%m';
        break;
      default:
        fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        groupFormat = '%Y-%m-%d';
    }

    // Aggregate mood trends
    const trends = await MoodEntry.aggregate([
      {
        $match: {
          userId,
          createdAt: { $gte: fromDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: groupFormat, date: '$createdAt' } },
          averageMood: { $avg: '$moodScore' },
          entryCount: { $sum: 1 },
          emotions: { $push: '$emotions' },
          date: { $first: '$createdAt' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get emotion trends
    const emotionTrends = await MoodEntry.aggregate([
      {
        $match: {
          userId,
          createdAt: { $gte: fromDate }
        }
      },
      { $unwind: '$emotions' },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: groupFormat, date: '$createdAt' } },
            emotion: '$emotions'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.date': 1 } }
    ]);

    // Format data for charts
    const chartData = trends.map(trend => ({
      date: trend._id,
      averageMood: Math.round(trend.averageMood * 10) / 10,
      entryCount: trend.entryCount,
      timestamp: trend.date
    }));

    // Calculate mood velocity (trend direction)
    let moodVelocity = 0;
    if (chartData.length >= 2) {
      const recent = chartData.slice(-3).map(d => d.averageMood);
      const older = chartData.slice(0, 3).map(d => d.averageMood);
      
      const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
      const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
      
      moodVelocity = recentAvg - olderAvg;
    }

    res.json({
      success: true,
      data: {
        trends: chartData,
        emotionTrends: emotionTrends.reduce((acc, item) => {
          if (!acc[item._id.emotion]) {
            acc[item._id.emotion] = [];
          }
          acc[item._id.emotion].push({
            date: item._id.date,
            count: item.count
          });
          return acc;
        }, {}),
        insights: {
          moodVelocity: Math.round(moodVelocity * 100) / 100,
          trendDirection: moodVelocity > 0.5 ? 'improving' : 
                         moodVelocity < -0.5 ? 'declining' : 'stable',
          averageMoodThisPeriod: chartData.length > 0 ? 
            Math.round((chartData.reduce((a, b) => a + b.averageMood, 0) / chartData.length) * 10) / 10 : 0,
          totalEntries: chartData.reduce((a, b) => a + b.entryCount, 0),
          mostActiveDay: chartData.reduce((max, current) => 
            current.entryCount > max.entryCount ? current : max, 
            { entryCount: 0, date: null }
          )
        },
        period,
        dateRange: {
          from: fromDate,
          to: now
        }
      }
    });

  } catch (error) {
    logger.error('Get mood trends error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

// @desc    Delete mood entry
// @route   DELETE /api/mood/:id
// @access  Private
const deleteMoodEntry = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const moodEntry = await MoodEntry.findOneAndDelete({
      _id: id,
      userId
    });

    if (!moodEntry) {
      return res.status(404).json({
        success: false,
        message: 'Mood entry not found'
      });
    }

    logger.info(`Mood entry deleted: ${id} by user ${userId}`);

    res.json({
      success: true,
      message: 'Mood entry deleted successfully'
    });

  } catch (error) {
    logger.error('Delete mood entry error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR
    });
  }
};

module.exports = {
  createMoodEntry,
  getMoodEntries,
  getMoodTrends,
  deleteMoodEntry
};
