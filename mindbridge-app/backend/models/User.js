const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters'],
    maxlength: [20, 'Username cannot exceed 20 characters'],
    match: [/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens'],
    lowercase: true,
    index: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email'],
    index: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  avatar: {
    type: String,
    default: function() {
      return `https://ui-avatars.com/api/?name=${this.username}&background=6366f1&color=ffffff&size=200`;
    }
  },
  isAnonymous: {
    type: Boolean,
    default: true
  },
  trustScore: {
    type: Number,
    default: 50,
    min: 0,
    max: 100,
    index: true
  },
  role: {
    type: String,
    enum: ['user', 'moderator', 'admin', 'super_admin'],
    default: 'user',
    index: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
  status: {
    type: String,
    enum: ['online', 'away', 'busy', 'offline', 'invisible'],
    default: 'offline',
    index: true
  },
  lastActive: {
    type: Date,
    default: Date.now,
    index: true
  },
  joinedAt: {
    type: Date,
    default: Date.now
  },
  profile: {
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot exceed 500 characters'],
      trim: true
    },
    age: {
      type: Number,
      min: 13,
      max: 120
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'non-binary', 'prefer-not-to-say', 'other']
    },
    location: {
      city: String,
      country: String,
      timezone: String
    },
    languages: [{
      type: String,
      enum: ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja', 'ko', 'ar', 'hi'],
      default: ['en']
    }],
    interests: [String],
    occupation: String,
    education: String
  },
  preferences: {
    topics: [{
      type: String,
      enum: ['anxiety', 'depression', 'stress', 'relationships', 'work', 'family', 'grief', 'addiction', 'trauma', 'general']
    }],
    availabilityHours: {
      start: { type: String, default: '09:00' },
      end: { type: String, default: '22:00' },
      timezone: { type: String, default: 'UTC' }
    },
    matchingCriteria: {
      ageRange: {
        min: { type: Number, default: 18 },
        max: { type: Number, default: 65 }
      },
      genderPreference: {
        type: String,
        enum: ['any', 'male', 'female', 'non-binary', 'same'],
        default: 'any'
      },
      experienceLevel: {
        type: String,
        enum: ['any', 'similar', 'more_experienced', 'less_experienced'],
        default: 'any'
      },
      maxResponseTime: {
        type: Number, // minutes
        default: 60
      }
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      crisis: { type: Boolean, default: true },
      newMatches: { type: Boolean, default: true },
      reminders: { type: Boolean, default: true },
      followUps: { type: Boolean, default: true }
    },
    privacy: {
      showOnline: { type: Boolean, default: false },
      allowMatching: { type: Boolean, default: true },
      shareLocation: { type: Boolean, default: false },
      profileVisibility: {
        type: String,
        enum: ['public', 'community', 'private'],
        default: 'community'
      }
    },
    communication: {
      preferredMethod: {
        type: String,
        enum: ['text', 'voice', 'video'],
        default: 'text'
      },
      autoTranslate: { type: Boolean, default: false },
      readReceipts: { type: Boolean, default: true }
    }
  },
  stats: {
    totalSessions: { type: Number, default: 0 },
    supportSessionsGiven: { type: Number, default: 0 },
    supportSessionsReceived: { type: Number, default: 0 },
    helpfulVotes: { type: Number, default: 0 },
    reportedCount: { type: Number, default: 0 },
    crisisInterventions: { type: Number, default: 0 },
    crisisAlertsTriggered: { type: Number, default: 0 },
    averageResponseTime: { type: Number, default: 0 }, // seconds
    averageSessionRating: { type: Number, default: 0 },
    streakDays: { type: Number, default: 0 },
    lastMoodEntry: Date,
    moodEntriesCount: { type: Number, default: 0 },
    totalMinutesHelped: { type: Number, default: 0 },
    successfulSessions: { type: Number, default: 0 },
    badges: [{
      name: String,
      earnedAt: Date,
      description: String
    }]
  },
  mentalHealthInfo: {
    currentChallenges: [String],
    previousExperience: {
      therapy: { type: Boolean, default: false },
      medication: { type: Boolean, default: false },
      selfHelp: { type: Boolean, default: false },
      peerSupport: { type: Boolean, default: false }
    },
    comfortLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'experienced'],
      default: 'beginner'
    },
    crisisHistory: {
      hasPreviousCrisis: { type: Boolean, default: false },
      lastCrisisDate: Date,
      triggerWarnings: [String]
    },
    preferredSupport: {
      type: String,
      enum: ['peer_only', 'professional_guided', 'mixed', 'crisis_only'],
      default: 'peer_only'
    }
  },
  flags: {
    isSuspended: { type: Boolean, default: false },
    suspensionReason: String,
    suspensionExpires: Date,
    isReported: { type: Boolean, default: false },
    requiresReview: { type: Boolean, default: false },
    isBanned: { type: Boolean, default: false },
    banReason: String,
    bannedAt: Date,
    reviewNotes: String,
    lastReviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    lastReviewedAt: Date
  },
  security: {
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: String,
    backupCodes: [String],
    loginAttempts: { type: Number, default: 0 },
    lockedUntil: Date,
    lastLoginIP: String,
    lastLoginLocation: String,
    sessionTokens: [{
      token: String,
      createdAt: { type: Date, default: Date.now },
      expiresAt: Date,
      deviceInfo: String
    }]
  },
  matching: {
    isAvailableForMatching: { type: Boolean, default: true },
    currentMatches: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      matchedAt: { type: Date, default: Date.now },
      compatibility: { type: Number, min: 0, max: 100 },
      status: {
        type: String,
        enum: ['pending', 'active', 'completed', 'declined'],
        default: 'pending'
      }
    }],
    matchHistory: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      sessionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SupportSession'
      },
      rating: { type: Number, min: 1, max: 5 },
      feedback: String,
      completedAt: Date
    }],
    preferences: {
      maxConcurrentMatches: { type: Number, default: 3, min: 1, max: 5 },
      minCompatibilityScore: { type: Number, default: 60, min: 0, max: 100 }
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Additional Indexes for performance
UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });
UserSchema.index({ trustScore: -1 });
UserSchema.index({ lastActive: -1 });
UserSchema.index({ 'preferences.topics': 1 });
UserSchema.index({ role: 1, status: 1 });
UserSchema.index({ 'flags.isSuspended': 1, 'flags.isBanned': 1 });
UserSchema.index({ createdAt: -1 });

// Compound indexes for complex queries
UserSchema.index({ status: 1, 'matching.isAvailableForMatching': 1, trustScore: -1 });
UserSchema.index({ 'preferences.topics': 1, status: 1, trustScore: -1 });

// Virtual for user reputation level
UserSchema.virtual('reputationLevel').get(function() {
  if (this.trustScore >= 90) return 'Expert Helper';
  if (this.trustScore >= 75) return 'Trusted Mentor';
  if (this.trustScore >= 60) return 'Reliable Peer';
  if (this.trustScore >= 40) return 'Active Member';
  if (this.trustScore >= 20) return 'New Helper';
  return 'Newcomer';
});

// Virtual for account age
UserSchema.virtual('accountAge').get(function() {
  return Date.now() - this.joinedAt.getTime();
});

// Virtual for account age in days
UserSchema.virtual('accountAgeDays').get(function() {
  return Math.floor(this.accountAge / (1000 * 60 * 60 * 24));
});

// Virtual for success rate
UserSchema.virtual('successRate').get(function() {
  if (this.stats.supportSessionsGiven === 0) return 0;
  return Math.round((this.stats.successfulSessions / this.stats.supportSessionsGiven) * 100);
});

// Virtual for crisis risk assessment
UserSchema.virtual('riskLevel').get(function() {
  let riskScore = 0;
  
  // Recent crisis alerts
  if (this.stats.crisisAlertsTriggered > 5) riskScore += 3;
  else if (this.stats.crisisAlertsTriggered > 2) riskScore += 2;
  else if (this.stats.crisisAlertsTriggered > 0) riskScore += 1;
  
  // Low trust score
  if (this.trustScore < 20) riskScore += 2;
  else if (this.trustScore < 40) riskScore += 1;
  
  // Suspension history
  if (this.flags.isSuspended || this.flags.isBanned) riskScore += 3;
  
  // High report count
  if (this.stats.reportedCount > 5) riskScore += 2;
  else if (this.stats.reportedCount > 2) riskScore += 1;
  
  if (riskScore >= 6) return 'high';
  if (riskScore >= 3) return 'medium';
  return 'low';
});

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Update avatar URL when username changes
UserSchema.pre('save', function(next) {
  if (this.isModified('username') && !this.avatar.includes('ui-avatars.com')) {
    // Only update if using default avatar
  }
  next();
});

// Compare password method
UserSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Update trust score based on positive interactions
UserSchema.methods.updateTrustScore = function(change, reason = '') {
  const oldScore = this.trustScore;
  this.trustScore = Math.max(0, Math.min(100, this.trustScore + change));
  
  // Log significant changes
  if (Math.abs(change) >= 5) {
    console.log(`Trust score updated for ${this.username}: ${oldScore} -> ${this.trustScore} (${reason})`);
  }
  
  return this.save();
};

// Check if user is available for matching
UserSchema.methods.isAvailableForMatching = function() {
  const now = new Date();
  const currentHour = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
  
  return this.matching.isAvailableForMatching && 
         this.preferences.privacy.allowMatching &&
         this.status !== 'offline' &&
         !this.flags.isSuspended &&
         !this.flags.isBanned &&
         currentHour >= this.preferences.availabilityHours.start &&
         currentHour <= this.preferences.availabilityHours.end &&
         this.matching.currentMatches.filter(m => m.status === 'active').length < this.matching.preferences.maxConcurrentMatches;
};

// Get compatibility score with another user
UserSchema.methods.getCompatibilityScore = function(otherUser) {
  let score = 0;
  let factors = 0;
  
  // Topic overlap
  const commonTopics = this.preferences.topics.filter(topic => 
    otherUser.preferences.topics.includes(topic)
  );
  if (commonTopics.length > 0) {
    score += (commonTopics.length / Math.max(this.preferences.topics.length, otherUser.preferences.topics.length)) * 30;
    factors++;
  }
  
  // Age compatibility
  if (this.profile.age && otherUser.profile.age) {
    const ageDiff = Math.abs(this.profile.age - otherUser.profile.age);
    if (ageDiff <= 5) score += 20;
    else if (ageDiff <= 10) score += 15;
    else if (ageDiff <= 20) score += 10;
    factors++;
  }
  
  // Trust score similarity (prefer users with similar or higher trust)
  const trustDiff = Math.abs(this.trustScore - otherUser.trustScore);
  if (trustDiff <= 10) score += 20;
  else if (trustDiff <= 25) score += 15;
  else if (trustDiff <= 50) score += 10;
  factors++;
  
  // Activity level compatibility
  const thisActivity = this.stats.totalSessions;
  const otherActivity = otherUser.stats.totalSessions;
  if (Math.abs(thisActivity - otherActivity) <= 10) score += 15;
  factors++;
  
  // Language compatibility
  const commonLanguages = this.profile.languages.filter(lang => 
    otherUser.profile.languages.includes(lang)
  );
  if (commonLanguages.length > 0) score += 15;
  factors++;
  
  return Math.round(score / Math.max(factors, 1));
};

// Add achievement badge
UserSchema.methods.addBadge = function(name, description) {
  const existingBadge = this.stats.badges.find(badge => badge.name === name);
  if (!existingBadge) {
    this.stats.badges.push({
      name,
      description,
      earnedAt: new Date()
    });
    return this.save();
  }
  return Promise.resolve(this);
};

// Check and award badges
UserSchema.methods.checkBadges = function() {
  const badges = [];
  
  // Helper badges
  if (this.stats.supportSessionsGiven >= 50 && !this.stats.badges.find(b => b.name === 'veteran_helper')) {
    badges.push({ name: 'veteran_helper', description: 'Provided support in 50+ sessions' });
  }
  
  if (this.stats.helpfulVotes >= 25 && !this.stats.badges.find(b => b.name === 'highly_rated')) {
    badges.push({ name: 'highly_rated', description: 'Received 25+ helpful votes' });
  }
  
  if (this.stats.crisisInterventions >= 5 && !this.stats.badges.find(b => b.name === 'crisis_responder')) {
    badges.push({ name: 'crisis_responder', description: 'Helped in 5+ crisis situations' });
  }
  
  // Streak badges
  if (this.stats.streakDays >= 30 && !this.stats.badges.find(b => b.name === 'consistent_supporter')) {
    badges.push({ name: 'consistent_supporter', description: '30-day activity streak' });
  }
  
  // Add badges
  badges.forEach(badge => {
    this.stats.badges.push({
      ...badge,
      earnedAt: new Date()
    });
  });
  
  if (badges.length > 0) {
    return this.save();
  }
  
  return Promise.resolve(this);
};

// Static method to find potential matches
UserSchema.statics.findPotentialMatches = async function(userId, limit = 10) {
  const user = await this.findById(userId);
  if (!user || !user.isAvailableForMatching()) return [];
  
  // Find users with similar interests who are available
  const potentialMatches = await this.find({
    _id: { $ne: userId },
    'matching.isAvailableForMatching': true,
    'preferences.privacy.allowMatching': true,
    status: { $in: ['online', 'away'] },
    'flags.isSuspended': false,
    'flags.isBanned': false,
    'preferences.topics': { $in: user.preferences.topics },
    trustScore: { $gte: user.matching.preferences.minCompatibilityScore - 20 }
  }).limit(limit * 3); // Get more than needed for filtering
  
  // Calculate compatibility scores and sort
  const matchesWithScores = potentialMatches.map(match => ({
    user: match,
    compatibility: user.getCompatibilityScore(match)
  })).filter(match => 
    match.compatibility >= user.matching.preferences.minCompatibilityScore
  ).sort((a, b) => b.compatibility - a.compatibility);
  
  return matchesWithScores.slice(0, limit);
};

// Static method for user analytics
UserSchema.statics.getAnalytics = function(days = 30) {
  const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  return this.aggregate([
    {
      $facet: {
        totalUsers: [{ $count: 'count' }],
        newUsers: [
          { $match: { createdAt: { $gte: fromDate } } },
          { $count: 'count' }
        ],
        activeUsers: [
          { $match: { lastActive: { $gte: fromDate } } },
          { $count: 'count' }
        ],
        usersByRole: [
          { $group: { _id: '$role', count: { $sum: 1 } } }
        ],
        trustScoreStats: [
          {
            $group: {
              _id: null,
              avgTrustScore: { $avg: '$trustScore' },
              highTrustUsers: {
                $sum: { $cond: [{ $gte: ['$trustScore', 80] }, 1, 0] }
              }
            }
          }
        ]
      }
    }
  ]);
};

module.exports = mongoose.model('User', UserSchema);
