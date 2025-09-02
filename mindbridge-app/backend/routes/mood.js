const express = require('express');
const {
  createMoodEntry,
  getMoodEntries,
  getMoodTrends,
  deleteMoodEntry
} = require('../controllers/moodController');
const {
  validateMoodEntry,
  validateMoodQuery,
  validateObjectId
} = require('../middleware/validation');
const {
  moodEntryLimiter,
  generalLimiter
} = require('../middleware/rateLimiter');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/mood
// @desc    Create or update mood entry
// @access  Private
router.post('/', auth, moodEntryLimiter, validateMoodEntry, createMoodEntry);

// @route   GET /api/mood
// @desc    Get user's mood entries
// @access  Private
router.get('/', auth, generalLimiter, validateMoodQuery, getMoodEntries);

// @route   GET /api/mood/trends
// @desc    Get mood trends and analytics
// @access  Private
router.get('/trends', auth, generalLimiter, validateMoodQuery, getMoodTrends);

// @route   DELETE /api/mood/:id
// @desc    Delete mood entry
// @access  Private
router.delete('/:id', auth, validateObjectId, deleteMoodEntry);

// @route   GET /api/mood/insights
// @desc    Get AI-powered mood insights
// @access  Private
router.get('/insights', auth, generalLimiter, async (req, res) => {
  try {
    const MoodEntry = require('../models/MoodEntry');
    const insights = await MoodEntry.getUserInsights(req.user._id);
    
    res.json({
      success: true,
      data: { insights }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching mood insights'
    });
  }
});

// @route   GET /api/mood/suggestions
// @desc    Get personalized mood improvement suggestions
// @access  Private
router.get('/suggestions', auth, generalLimiter, async (req, res) => {
  try {
    const MoodEntry = require('../models/MoodEntry');
    const recentEntries = await MoodEntry.find({
      userId: req.user._id
    })
    .sort({ createdAt: -1 })
    .limit(7);
    
    // Generate suggestions based on recent mood patterns
    const suggestions = [];
    const avgMood = recentEntries.reduce((sum, entry) => sum + entry.moodScore, 0) / recentEntries.length;
    
    if (avgMood < 5) {
      suggestions.push({
        type: 'activity',
        title: 'Try a mindfulness exercise',
        description: 'Short breathing exercises can help improve mood',
        priority: 'high'
      });
      
      suggestions.push({
        type: 'social',
        title: 'Connect with a peer supporter',
        description: 'Talking to someone who understands can help',
        priority: 'medium'
      });
    }
    
    if (avgMood > 7) {
      suggestions.push({
        type: 'giving',
        title: 'Help someone else today',
        description: 'Supporting others can boost your own wellbeing',
        priority: 'low'
      });
    }
    
    res.json({
      success: true,
      data: { suggestions }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating suggestions'
    });
  }
});

module.exports = router;
