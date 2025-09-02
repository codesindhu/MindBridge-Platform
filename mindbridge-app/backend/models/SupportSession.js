const mongoose = require('mongoose');

const SupportSessionSchema = new mongoose.Schema({
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['supporter', 'seeker', 'moderator', 'observer'],
      required: true
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    leftAt: Date,
    isActive: {
      type: Boolean,
      default: true
    },
    contributions: {
      messagesCount: { type: Number, default: 0 },
      helpfulnessRating: { type: Number, min: 1, max: 5 },
      engagementScore: { type: Number, default: 0 }
    }
  }],
  chatId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['one_on_one', 'group_support', 'crisis_intervention', 'guided_session', 'peer_mentoring'],
    required: true,
    default: 'one_on_one'
  },
  topic: {
    type: String,
    enum: ['anxiety', 'depression', 'stress', 'relationships', 'work', 'family', 'crisis', 'general', 'grief', 'addiction'],
    required: true,
    default: 'general'
  },
  status: {
    type: String,
    enum: ['scheduled', 'active', 'paused', 'completed', 'cancelled', 'emergency_ended'],
    default: 'active',
    index: true
  },
  startTime: {
    type: Date,
    default: Date.now,
    index: true
  },
  endTime: Date,
  scheduledDuration: {
    type: Number, // minutes
    default: 60,
    min: 15,
    max: 180
  },
  actualDuration: {
    type: Number, // minutes
    min: 0
  },
  goals: [{
    description: {
      type: String,
      required: true,
      maxlength: [200, 'Goal description cannot exceed 200 characters']
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium'
    },
    achieved: {
      type: Boolean,
      default: false
    },
    notes: {
      type: String,
      maxlength: [500, 'Goal notes cannot exceed 500 characters']
    }
  }],
  interventions: [{
    type: {
      type: String,
      enum: ['active_listening', 'cognitive_restructuring', 'breathing_exercise', 'grounding_technique', 'resource_sharing', 'crisis_intervention'],
      required: true
    },
    description: {
      type: String,
      required: true,
      maxlength: [300, 'Intervention description cannot exceed 300 characters']
    },
    implementedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    implementedAt: {
      type: Date,
      default: Date.now
    },
    effectiveness: {
      type: Number,
      min: 1,
      max: 5
    },
    feedback: {
      type: String,
      maxlength: [500, 'Intervention feedback cannot exceed 500 characters']
    }
  }],
  mood: {
    before: {
      seekerMood: { type: Number, min: 1, max: 10 },
      supporterMood: { type: Number, min: 1, max: 10 },
      recordedAt: Date
    },
    after: {
      seekerMood: { type: Number, min: 1, max: 10 },
      supporterMood: { type: Number, min: 1, max: 10 },
      recordedAt: Date
    },
    improvement: {
      type: Number,
      default: 0
    }
  },
  feedback: [{
    fromUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    aboutUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    categories: {
      helpfulness: { type: Number, min: 1, max: 5 },
      empathy: { type: Number, min: 1, max: 5 },
      communication: { type: Number, min: 1, max: 5 },
      professionalism: { type: Number, min: 1, max: 5 },
      safety: { type: Number, min: 1, max: 5 }
    },
    comments: {
      type: String,
      maxlength: [1000, 'Feedback comments cannot exceed 1000 characters']
    },
    isAnonymous: {
      type: Boolean,
      default: true
    }
  }],
  resources: [{
    type: {
      type: String,
      enum: ['article', 'video', 'app', 'book', 'website', 'hotline', 'professional_service'],
      required: true
    },
    title: {
      type: String,
      required: true,
      maxlength: [200, 'Resource title cannot exceed 200 characters']
    },
    url: String,
    description: {
      type: String,
      maxlength: [500, 'Resource description cannot exceed 500 characters']
    },
    sharedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    },
    helpful: {
      type: Boolean
    },
    accessed: {
      type: Boolean,
      default: false
    }
  }],
  outcomes: {
    primaryGoalAchieved: {
      type: Boolean,
      default: false
    },
    seekerSatisfaction: {
      type: Number,
      min: 1,
      max: 5
    },
    supporterSatisfaction: {
      type: Number,
      min: 1,
      max: 5
    },
    overallEffectiveness: {
      type: Number,
      min: 1,
      max: 5
    },
    wouldRecommend: {
      type: Boolean
    },
    followUpNeeded: {
      type: Boolean,
      default: false
    },
    referralMade: {
      type: Boolean,
      default: false
    },
    crisisResolved: {
      type: Boolean
    }
  },
  analytics: {
    messageCount: { type: Number, default: 0 },
    averageResponseTime: { type: Number, default: 0 },
    sentimentTrend: [{
      timestamp: Date,
      overallSentiment: Number,
      seekerSentiment: Number,
      supporterSentiment: Number
    }],
    engagementMetrics: {
      participationRate: { type: Number, default: 0 }, // Percentage of time participants were active
      messageBalance: { type: Number, default: 0 }, // How balanced the conversation was
      emotionalSupport: { type: Number, default: 0 }, // Level of emotional support provided
      practicalSupport: { type: Number, default: 0 }  // Level of practical support provided
    },
    keyMoments: [{
      timestamp: Date,
      type: {
        type: String,
        enum: ['breakthrough', 'crisis_point', 'resolution', 'connection_made', 'resistance', 'emotional_release']
      },
      description: String,
      impact: {
        type: String,
        enum: ['positive', 'negative', 'neutral'],
        default: 'neutral'
      }
    }]
  },
  followUp: {
    isScheduled: {
      type: Boolean,
      default: false
    },
    scheduledFor: Date,
    type: {
      type: String,
      enum: ['check_in', 'continued_support', 'goal_review', 'crisis_followup']
    },
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: Date,
    notes: {
      type: String,
      maxlength: [1000, 'Follow-up notes cannot exceed 1000 characters']
    }
  },
  quality: {
    moderatorReview: {
      reviewed: {
        type: Boolean,
        default: false
      },
      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      reviewedAt: Date,
      score: {
        type: Number,
        min: 1,
        max: 5
      },
      notes: {
        type: String,
        maxlength: [1000, 'Review notes cannot exceed 1000 characters']
      },
      flagged: {
        type: Boolean,
        default: false
      },
      flagReason: String
    },
    aiAssessment: {
      overallQuality: { type: Number, min: 0, max: 1 },
      supportQuality: { type: Number, min: 0, max: 1 },
      safetyScore: { type: Number, min: 0, max: 1 },
      empathyScore: { type: Number, min: 0, max: 1 },
      professionalismScore: { type: Number, min: 0, max: 1 },
      processedAt: Date
    }
  },
  metadata: {
    sessionType: {
      type: String,
      enum: ['text_chat', 'voice_call', 'video_call', 'hybrid'],
      default: 'text_chat'
    },
    language: {
      type: String,
      default: 'en'
    },
    timezone: String,
    tags: [String],
    internalNotes: [{
      note: String,
      addedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      addedAt: {
        type: Date,
        default: Date.now
      }
    }]
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
SupportSessionSchema.index({ chatId: 1 });
SupportSessionSchema.index({ 'participants.userId': 1 });
SupportSessionSchema.index({ status: 1, startTime: -1 });
SupportSessionSchema.index({ type: 1, topic: 1 });
SupportSessionSchema.index({ startTime: -1 });
SupportSessionSchema.index({ 'followUp.scheduledFor': 1, 'followUp.completed': 1 });

// Compound indexes
SupportSessionSchema.index({ status: 1, type: 1, startTime: -1 });
SupportSessionSchema.index({ 'participants.userId': 1, status: 1, startTime: -1 });

// Virtual for session duration in minutes
SupportSessionSchema.virtual('durationMinutes').get(function() {
  if (this.actualDuration) return this.actualDuration;
  if (!this.endTime) return null;
  return Math.floor((this.endTime - this.startTime) / (1000 * 60));
});

// Virtual for mood improvement calculation
SupportSessionSchema.virtual('moodImprovement').get(function() {
  if (!this.mood.before?.seekerMood || !this.mood.after?.seekerMood) return null;
  return this.mood.after.seekerMood - this.mood.before.seekerMood;
});

// Virtual for success rate
SupportSessionSchema.virtual('successRate').get(function() {
  let score = 0;
  let factors = 0;

  if (this.outcomes.primaryGoalAchieved) { score += 25; factors++; }
  if (this.outcomes.seekerSatisfaction >= 4) { score += 25; factors++; }
  if (this.moodImprovement > 0) { score += 25; factors++; }
  if (!this.outcomes.followUpNeeded) { score += 25; factors++; }

  return factors > 0 ? score / factors : 0;
});

// Virtual for participant roles
SupportSessionSchema.virtual('seeker').get(function() {
  return this.participants.find(p => p.role === 'seeker');
});

SupportSessionSchema.virtual('supporter').get(function() {
  return this.participants.find(p => p.role === 'supporter');
});

// Method to end session
SupportSessionSchema.methods.endSession = function(endData = {}) {
  this.status = 'completed';
  this.endTime = new Date();
  this.actualDuration = Math.floor((this.endTime - this.startTime) / (1000 * 60));
  
  if (endData.outcomes) {
    this.outcomes = { ...this.outcomes, ...endData.outcomes };
  }
  
  return this.save();
};

// Method to add feedback
SupportSessionSchema.methods.addFeedback = function(feedbackData) {
  this.feedback.push(feedbackData);
  return this.save();
};

// Method to schedule follow-up
SupportSessionSchema.methods.scheduleFollowUp = function(followUpData) {
  this.followUp = {
    isScheduled: true,
    ...followUpData
  };
  
  this.outcomes.followUpNeeded = true;
  return this.save();
};

// Method to record mood
SupportSessionSchema.methods.recordMood = function(moodData, timing = 'before') {
  this.mood[timing] = {
    ...moodData,
    recordedAt: new Date()
  };
  
  // Calculate improvement if both before and after are recorded
  if (this.mood.before?.seekerMood && this.mood.after?.seekerMood) {
    this.mood.improvement = this.mood.after.seekerMood - this.mood.before.seekerMood;
  }
  
  return this.save();
};

// Method to add intervention
SupportSessionSchema.methods.addIntervention = function(interventionData) {
  this.interventions.push({
    ...interventionData,
    implementedAt: new Date()
  });
  
  return this.save();
};

// Method to share resource
SupportSessionSchema.methods.shareResource = function(resourceData) {
  this.resources.push({
    ...resourceData,
    sharedAt: new Date()
  });
  
  return this.save();
};

// Static method to get session analytics
SupportSessionSchema.statics.getSessionAnalytics = function(days = 30) {
  const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  return this.aggregate([
    { $match: { startTime: { $gte: fromDate } } },
    {
      $group: {
        _id: null,
        totalSessions: { $sum: 1 },
        completedSessions: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        averageDuration: { $avg: '$actualDuration' },
        averageSeekerSatisfaction: { $avg: '$outcomes.seekerSatisfaction' },
        averageSupporterSatisfaction: { $avg: '$outcomes.supporterSatisfaction' },
        goalAchievementRate: {
          $avg: { $cond: ['$outcomes.primaryGoalAchieved', 1, 0] }
        },
        followUpRate: {
          $avg: { $cond: ['$followUp.isScheduled', 1, 0] }
        }
      }
    }
  ]);
};

// Static method to get popular topics
SupportSessionSchema.statics.getPopularTopics = function(days = 30) {
  const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  return this.aggregate([
    { $match: { startTime: { $gte: fromDate } } },
    {
      $group: {
        _id: '$topic',
        count: { $sum: 1 },
        averageSatisfaction: { $avg: '$outcomes.seekerSatisfaction' },
        averageDuration: { $avg: '$actualDuration' }
      }
    },
    { $sort: { count: -1 } }
  ]);
};

// Pre-save middleware
SupportSessionSchema.pre('save', function(next) {
  // Update participant message counts
  if (this.analytics.messageCount) {
    // This would be updated when messages are added to the associated chat
  }
  
  next();
});

// Post-save middleware to update user stats
SupportSessionSchema.post('save', async function(doc) {
  if (doc.status === 'completed') {
    try {
      const User = require('./User');
      
      // Update stats for all participants
      for (const participant of doc.participants) {
        const updates = { $inc: {} };
        
        if (participant.role === 'supporter') {
          updates.$inc['stats.supportSessionsGiven'] = 1;
          if (doc.feedback.some(f => f.aboutUserId.toString() === participant.userId.toString() && f.rating >= 4)) {
            updates.$inc['stats.helpfulVotes'] = 1;
          }
        } else if (participant.role === 'seeker') {
          updates.$inc['stats.supportSessionsReceived'] = 1;
        }
        
        await User.findByIdAndUpdate(participant.userId, updates);
      }
    } catch (error) {
      console.error('Error updating user session stats:', error);
    }
  }
});

module.exports = mongoose.model('SupportSession', SupportSessionSchema);
