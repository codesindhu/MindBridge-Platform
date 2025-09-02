const mongoose = require('mongoose');

const MoodEntrySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  moodScore: {
    type: Number,
    required: [true, 'Mood score is required'],
    min: [1, 'Mood score must be at least 1'],
    max: [10, 'Mood score cannot exceed 10'],
    validate: {
      validator: Number.isInteger,
      message: 'Mood score must be an integer'
    }
  },
  emotions: [{
    type: String,
    enum: [
      'happy', 'sad', 'anxious', 'angry', 'confused',
      'excited', 'frustrated', 'calm', 'overwhelmed', 'grateful',
      'lonely', 'hopeful', 'disappointed', 'proud', 'scared',
      'content', 'restless', 'peaceful', 'worried', 'optimistic'
    ],
    trim: true,
    lowercase: true
  }],
  triggers: [{
    type: String,
    trim: true,
    maxlength: [100, 'Trigger description cannot exceed 100 characters']
  }],
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  aiSentiment: {
    score: {
      type: Number,
      min: -1,
      max: 1,
      default: 0
    },
    label: {
      type: String,
      enum: ['positive', 'negative', 'neutral'],
      default: 'neutral'
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    },
    processedAt: {
      type: Date,
      default: Date.now
    }
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      validate: {
        validator: function(coordinates) {
          return coordinates.length === 2 && 
                 coordinates[0] >= -180 && coordinates[0] <= 180 &&
                 coordinates[1] >= -90 && coordinates[1] <= 90;
        },
        message: 'Invalid coordinates'
      }
    },
    city: String,
    country: String
  },
  weather: {
    condition: String,
    temperature: Number,
    humidity: Number,
    description: String
  },
  context: {
    timeOfDay: {
      type: String,
      enum: ['morning', 'afternoon', 'evening', 'night'],
      default: function() {
        const hour = new Date().getHours();
        if (hour < 6) return 'night';
        if (hour < 12) return 'morning';
        if (hour < 18) return 'afternoon';
        return 'evening';
      }
    },
    dayOfWeek: {
      type: String,
      enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
      default: function() {
        const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        return days[new Date().getDay()];
      }
    },
    isWeekend: {
      type: Boolean,
      default: function() {
        const day = new Date().getDay();
        return day === 0 || day === 6;
      }
    },
    stressLevel: {
      type: Number,
      min: 1,
      max: 10
    },
    energyLevel: {
      type: Number,
      min: 1,
      max: 10
    },
    socialActivity: {
      type: String,
      enum: ['alone', 'with_friends', 'with_family', 'at_work', 'in_public']
    }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true,
    maxlength: [50, 'Tag cannot exceed 50 characters']
  }],
  isPrivate: {
    type: Boolean,
    default: true
  },
  metadata: {
    entryMethod: {
      type: String,
      enum: ['manual', 'reminder', 'scheduled', 'crisis_followup'],
      default: 'manual'
    },
    deviceType: {
      type: String,
      enum: ['mobile', 'desktop', 'tablet'],
      default: 'mobile'
    },
    completionTime: {
      type: Number, // seconds taken to complete entry
      min: 0
    },
    version: {
      type: String,
      default: '1.0'
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
MoodEntrySchema.index({ userId: 1, createdAt: -1 });
MoodEntrySchema.index({ userId: 1, moodScore: 1 });
MoodEntrySchema.index({ createdAt: -1 });
MoodEntrySchema.index({ 'aiSentiment.label': 1 });
MoodEntrySchema.index({ emotions: 1 });
MoodEntrySchema.index({ 'context.timeOfDay': 1 });
MoodEntrySchema.index({ 'context.dayOfWeek': 1 });

// Compound indexes for analytics
MoodEntrySchema.index({ userId: 1, 'context.dayOfWeek': 1, createdAt: -1 });
MoodEntrySchema.index({ userId: 1, emotions: 1, createdAt: -1 });

// Virtual for mood category
MoodEntrySchema.virtual('moodCategory').get(function() {
  if (this.moodScore >= 8) return 'excellent';
  if (this.moodScore >= 6) return 'good';
  if (this.moodScore >= 4) return 'neutral';
  if (this.moodScore >= 2) return 'poor';
  return 'very_poor';
});

// Virtual for sentiment-mood alignment
MoodEntrySchema.virtual('sentimentMoodAlignment').get(function() {
  if (!this.aiSentiment.score) return 'unknown';
  
  const expectedSentiment = (this.moodScore - 5.5) / 4.5; // Normalize to -1 to 1
  const actualSentiment = this.aiSentiment.score;
  const difference = Math.abs(expectedSentiment - actualSentiment);
  
  if (difference < 0.3) return 'aligned';
  if (difference < 0.6) return 'somewhat_aligned';
  return 'misaligned';
});

// Virtual for risk level based on multiple factors
MoodEntrySchema.virtual('riskLevel').get(function() {
  let riskScore = 0;
  
  // Low mood score
  if (this.moodScore <= 3) riskScore += 3;
  else if (this.moodScore <= 5) riskScore += 1;
  
  // Negative emotions
  const negativeEmotions = ['sad', 'anxious', 'angry', 'frustrated', 'overwhelmed', 'lonely', 'scared', 'worried'];
  const negCount = this.emotions.filter(emotion => negativeEmotions.includes(emotion)).length;
  riskScore += Math.min(negCount, 3);
  
  // Negative sentiment
  if (this.aiSentiment.score < -0.5) riskScore += 2;
  else if (this.aiSentiment.score < -0.2) riskScore += 1;
  
  // Crisis-related keywords in notes
  if (this.notes) {
    const crisisKeywords = ['hopeless', 'worthless', 'suicide', 'hurt myself', 'give up'];
    const crisisMatches = crisisKeywords.filter(keyword => 
      this.notes.toLowerCase().includes(keyword)
    ).length;
    riskScore += crisisMatches * 2;
  }
  
  if (riskScore >= 6) return 'high';
  if (riskScore >= 3) return 'medium';
  return 'low';
});

// Method to calculate streak
MoodEntrySchema.methods.calculateStreak = async function() {
  const userId = this.userId;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  let streak = 0;
  let currentDate = new Date(today);
  
  while (streak < 365) { // Max 365 days to prevent infinite loop
    const entry = await this.constructor.findOne({
      userId,
      createdAt: {
        $gte: currentDate,
        $lt: new Date(currentDate.getTime() + 24 * 60 * 60 * 1000)
      }
    });
    
    if (!entry) break;
    
    streak++;
    currentDate.setDate(currentDate.getDate() - 1);
  }
  
  return streak;
};

// Method to get mood patterns
MoodEntrySchema.methods.getPatterns = async function() {
  const userId = this.userId;
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  
  const entries = await this.constructor.find({
    userId,
    createdAt: { $gte: thirtyDaysAgo }
  }).sort({ createdAt: 1 });
  
  if (entries.length < 7) return null;
  
  // Analyze patterns
  const patterns = {
    averageMood: entries.reduce((sum, entry) => sum + entry.moodScore, 0) / entries.length,
    moodVariability: 0,
    bestTimeOfDay: null,
    worstTimeOfDay: null,
    trendDirection: 'stable'
  };
  
  // Calculate variability (standard deviation)
  const mean = patterns.averageMood;
  const variance = entries.reduce((sum, entry) => sum + Math.pow(entry.moodScore - mean, 2), 0) / entries.length;
  patterns.moodVariability = Math.sqrt(variance);
  
  // Find best/worst times of day
  const timeStats = {};
  entries.forEach(entry => {
    const time = entry.context.timeOfDay;
    if (!timeStats[time]) timeStats[time] = { total: 0, count: 0 };
    timeStats[time].total += entry.moodScore;
    timeStats[time].count++;
  });
  
  let bestScore = 0, worstScore = 10;
  Object.entries(timeStats).forEach(([time, stats]) => {
    const avg = stats.total / stats.count;
    if (avg > bestScore) {
      bestScore = avg;
      patterns.bestTimeOfDay = time;
    }
    if (avg < worstScore) {
      worstScore = avg;
      patterns.worstTimeOfDay = time;
    }
  });
  
  // Calculate trend (first half vs second half)
  const midpoint = Math.floor(entries.length / 2);
  const firstHalf = entries.slice(0, midpoint);
  const secondHalf = entries.slice(midpoint);
  
  const firstAvg = firstHalf.reduce((sum, entry) => sum + entry.moodScore, 0) / firstHalf.length;
  const secondAvg = secondHalf.reduce((sum, entry) => sum + entry.moodScore, 0) / secondHalf.length;
  
  const difference = secondAvg - firstAvg;
  if (difference > 0.5) patterns.trendDirection = 'improving';
  else if (difference < -0.5) patterns.trendDirection = 'declining';
  
  return patterns;
};

// Static method to get user insights
MoodEntrySchema.statics.getUserInsights = async function(userId, days = 30) {
  const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  const insights = await this.aggregate([
    { $match: { userId, createdAt: { $gte: fromDate } } },
    {
      $group: {
        _id: null,
        averageMood: { $avg: '$moodScore' },
        totalEntries: { $sum: 1 },
        moodDistribution: {
          $push: '$moodScore'
        },
        topEmotions: {
          $push: '$emotions'
        },
        commonTriggers: {
          $push: '$triggers'
        },
        riskEntries: {
          $sum: { $cond: [{ $lte: ['$moodScore', 3] }, 1, 0] }
        }
      }
    }
  ]);
  
  return insights[0] || null;
};

// Pre-save middleware
MoodEntrySchema.pre('save', function(next) {
  // Limit emotions to 10
  if (this.emotions && this.emotions.length > 10) {
    this.emotions = this.emotions.slice(0, 10);
  }
  
  // Limit triggers to 10
  if (this.triggers && this.triggers.length > 10) {
    this.triggers = this.triggers.slice(0, 10);
  }
  
  // Limit tags to 5
  if (this.tags && this.tags.length > 5) {
    this.tags = this.tags.slice(0, 5);
  }
  
  next();
});

// Post-save middleware to update user stats
MoodEntrySchema.post('save', async function(doc) {
  try {
    const User = require('./User');
    await User.findByIdAndUpdate(doc.userId, {
      $inc: { 'stats.moodEntriesCount': 1 },
      $set: { 'stats.lastMoodEntry': doc.createdAt }
    });
  } catch (error) {
    console.error('Error updating user mood stats:', error);
  }
});

module.exports = mongoose.model('MoodEntry', MoodEntrySchema);
