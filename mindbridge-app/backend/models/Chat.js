const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: function() {
      return this.type !== 'system' && this.type !== 'crisis_alert';
    }
  },
  content: {
    type: String,
    required: true,
    maxlength: [2000, 'Message cannot exceed 2000 characters'],
    trim: true
  },
  type: {
    type: String,
    enum: ['text', 'emoji', 'system', 'crisis_alert', 'resource', 'image', 'file'],
    default: 'text',
    index: true
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  edited: {
    isEdited: { type: Boolean, default: false },
    editedAt: Date,
    originalContent: String,
    editHistory: [{
      content: String,
      editedAt: { type: Date, default: Date.now }
    }]
  },
  reactions: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    emoji: {
      type: String,
      enum: ['👍', '❤️', '😊', '😢', '😡', '😮', '🤝', '🙏']
    },
    timestamp: { type: Date, default: Date.now }
  }],
  sentiment: {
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
    isCrisis: {
      type: Boolean,
      default: false,
      index: true
    },
    crisisScore: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    },
    processedAt: Date
  },
  attachments: [{
    type: {
      type: String,
      enum: ['image', 'file', 'audio', 'video']
    },
    filename: String,
    originalName: String,
    url: String,
    size: Number,
    mimeType: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  mentions: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    username: String,
    position: Number // Position in message where mention occurs
  }],
  replyTo: {
    messageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chat.messages'
    },
    preview: String
  },
  delivery: {
    delivered: { type: Boolean, default: false },
    deliveredAt: Date,
    read: { type: Boolean, default: false },
    readAt: Date,
    readBy: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      readAt: { type: Date, default: Date.now }
    }]
  },
  moderation: {
    isReviewed: { type: Boolean, default: false },
    isApproved: { type: Boolean, default: true },
    flaggedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    flagReason: {
      type: String,
      enum: ['inappropriate_content', 'harassment', 'spam', 'crisis_content', 'off_topic', 'personal_info']
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewedAt: Date,
    moderationNotes: String,
    autoModerated: { type: Boolean, default: false }
  }
});

const ChatSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  type: {
    type: String,
    enum: ['peer_to_peer', 'group_support', 'crisis_intervention', 'moderated', 'guided_session'],
    default: 'peer_to_peer',
    index: true
  },
  participants: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['peer', 'moderator', 'crisis_responder', 'observer', 'facilitator'],
      default: 'peer'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    leftAt: Date,
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    lastSeen: {
      type: Date,
      default: Date.now
    },
    permissions: {
      canSendMessages: { type: Boolean, default: true },
      canSendFiles: { type: Boolean, default: true },
      canReact: { type: Boolean, default: true },
      canMention: { type: Boolean, default: true }
    },
    notifications: {
      muted: { type: Boolean, default: false },
      mutedUntil: Date
    }
  }],
  messages: [MessageSchema],
  status: {
    type: String,
    enum: ['active', 'paused', 'closed', 'escalated', 'archived'],
    default: 'active',
    index: true
  },
  topic: {
    type: String,
    enum: ['anxiety', 'depression', 'stress', 'relationships', 'work', 'family', 'crisis', 'general', 'grief', 'addiction', 'trauma'],
    default: 'general',
    index: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
    index: true
  },
  settings: {
    maxParticipants: {
      type: Number,
      default: 2,
      min: 2,
      max: 20
    },
    allowJoining: {
      type: Boolean,
      default: true
    },
    requireModeration: {
      type: Boolean,
      default: false
    },
    autoCloseAfterHours: {
      type: Number,
      default: 24,
      min: 1,
      max: 168 // 1 week
    },
    language: {
      type: String,
      default: 'en'
    },
    isPrivate: {
      type: Boolean,
      default: true
    },
    allowFileSharing: {
      type: Boolean,
      default: false
    },
    autoTranslate: {
      type: Boolean,
      default: false
    },
    profanityFilter: {
      type: Boolean,
      default: true
    }
  },
  matching: {
    matchedUsers: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      compatibilityScore: Number,
      matchedAt: Date
    }],
    matchingCriteria: {
      topics: [String],
      trustScoreRange: {
        min: { type: Number, default: 0 },
        max: { type: Number, default: 100 }
      },
      experienceLevel: String
    }
  },
  analytics: {
    totalMessages: { type: Number, default: 0 },
    uniqueParticipants: { type: Number, default: 0 },
    averageResponseTime: { type: Number, default: 0 },
    sentimentTrend: [{
      timestamp: Date,
      overallScore: Number,
      messageCount: Number
    }],
    crisisAlertsTriggered: { type: Number, default: 0 },
    moderationActions: { type: Number, default: 0 },
    participantSatisfaction: [{
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      },
      rating: { type: Number, min: 1, max: 5 },
      feedback: String,
      submittedAt: Date
    }],
    keyMetrics: {
      engagementScore: { type: Number, default: 0 },
      helpfulnessScore: { type: Number, default: 0 },
      safetyScore: { type: Number, default: 100 },
      resolutionRate: { type: Number, default: 0 }
    }
  },
  session: {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SupportSession'
    },
    goals: [String],
    outcome: {
      type: String,
      enum: ['successful', 'partially_successful', 'unsuccessful', 'ended_early', 'escalated']
    },
    followUpRequired: {
      type: Boolean,
      default: false
    },
    followUpScheduled: Date
  },
  crisis: {
    hasActiveCrisis: {
      type: Boolean,
      default: false,
      index: true
    },
    crisisAlerts: [{
      alertId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'CrisisAlert'
      },
      triggeredAt: Date,
      severity: String,
      resolved: { type: Boolean, default: false }
    }],
    escalationLevel: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    assignedCrisisResponder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  resources: [{
    type: {
      type: String,
      enum: ['article', 'video', 'app', 'hotline', 'website', 'book', 'professional_service']
    },
    title: String,
    url: String,
    description: String,
    sharedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    sharedAt: { type: Date, default: Date.now },
    category: String,
    helpful: { type: Number, default: 0 },
    notHelpful: { type: Number, default: 0 }
  }],
  metadata: {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    closedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    closedAt: Date,
    closedReason: {
      type: String,
      enum: ['completed', 'timeout', 'user_left', 'escalated', 'inappropriate', 'technical_issue']
    },
    tags: [String],
    notes: String,
    timezone: String,
    source: {
      type: String,
      enum: ['web', 'mobile', 'api'],
      default: 'web'
    },
    ipAddress: String,
    userAgent: String
  },
  archival: {
    isArchived: { type: Boolean, default: false },
    archivedAt: Date,
    archiveReason: String,
    retentionPeriod: { type: Number, default: 365 } // days
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
ChatSchema.index({ roomId: 1 });
ChatSchema.index({ 'participants.userId': 1 });
ChatSchema.index({ status: 1 });
ChatSchema.index({ createdAt: -1 });
ChatSchema.index({ topic: 1 });
ChatSchema.index({ priority: -1 });
ChatSchema.index({ type: 1, status: 1 });
ChatSchema.index({ 'crisis.hasActiveCrisis': 1 });

// Message indexes
ChatSchema.index({ 'messages.timestamp': -1 });
ChatSchema.index({ 'messages.senderId': 1 });
ChatSchema.index({ 'messages.sentiment.isCrisis': 1 });

// Compound indexes for complex queries
ChatSchema.index({ 'participants.userId': 1, status: 1, updatedAt: -1 });
ChatSchema.index({ topic: 1, status: 1, priority: -1 });

// Virtual for active participants count
ChatSchema.virtual('activeParticipantsCount').get(function() {
  return this.participants.filter(p => p.isActive).length;
});

// Virtual for last message
ChatSchema.virtual('lastMessage').get(function() {
  return this.messages.length > 0 ? this.messages[this.messages.length - 1] : null;
});

// Virtual for unread messages count per user
ChatSchema.virtual('unreadCount').get(function() {
  // This would be calculated per user in the API response
  return 0;
});

// Virtual for chat duration
ChatSchema.virtual('duration').get(function() {
  const endTime = this.metadata.closedAt || new Date();
  return endTime - this.createdAt;
});

// Virtual for average sentiment
ChatSchema.virtual('averageSentiment').get(function() {
  const textMessages = this.messages.filter(m => m.type === 'text' && m.sentiment.score !== 0);
  if (textMessages.length === 0) return 0;
  
  const totalSentiment = textMessages.reduce((sum, msg) => sum + msg.sentiment.score, 0);
  return totalSentiment / textMessages.length;
});

// Method to add message
ChatSchema.methods.addMessage = function(senderId, content, type = 'text', additionalData = {}) {
  const message = {
    senderId: type === 'system' || type === 'crisis_alert' ? null : senderId,
    content,
    type,
    timestamp: new Date(),
    ...additionalData
  };

  this.messages.push(message);
  this.analytics.totalMessages++;
  
  return this.save();
};

// Method to update sentiment for last message
ChatSchema.methods.updateLastMessageSentiment = function(sentimentData) {
  if (this.messages.length > 0) {
    const lastMessage = this.messages[this.messages.length - 1];
    lastMessage.sentiment = {
      ...sentimentData,
      processedAt: new Date()
    };
    
    // Update analytics
    this.analytics.sentimentTrend.push({
      timestamp: new Date(),
      overallScore: sentimentData.score,
      messageCount: this.analytics.totalMessages
    });
    
    // Keep only last 100 sentiment data points
    if (this.analytics.sentimentTrend.length > 100) {
      this.analytics.sentimentTrend = this.analytics.sentimentTrend.slice(-100);
    }
    
    // Handle crisis detection
    if (sentimentData.isCrisis) {
      this.priority = 'critical';
      this.crisis.hasActiveCrisis = true;
      this.analytics.crisisAlertsTriggered++;
      
      // Auto-escalate if multiple crisis alerts
      if (this.analytics.crisisAlertsTriggered >= 3) {
        this.crisis.escalationLevel = Math.min(this.crisis.escalationLevel + 1, 5);
      }
    }
  }
  
  return this.save();
};

// Method to add participant
ChatSchema.methods.addParticipant = function(userId, role = 'peer', permissions = {}) {
  const existing = this.participants.find(p => p.userId.toString() === userId.toString());
  if (!existing) {
    this.participants.push({
      userId,
      role,
      joinedAt: new Date(),
      permissions: {
        canSendMessages: true,
        canSendFiles: this.settings.allowFileSharing,
        canReact: true,
        canMention: true,
        ...permissions
      }
    });
    
    this.analytics.uniqueParticipants = this.participants.length;
  } else if (!existing.isActive) {
    // Reactivate existing participant
    existing.isActive = true;
    existing.joinedAt = new Date();
    existing.leftAt = undefined;
  }
  
  return this.save();
};

// Method to remove participant
ChatSchema.methods.removeParticipant = function(userId, reason = 'user_left') {
  const participant = this.participants.find(p => p.userId.toString() === userId.toString());
  if (participant) {
    participant.isActive = false;
    participant.leftAt = new Date();
    
    // Add system message
    this.messages.push({
      senderId: null,
      content: `User left the conversation (${reason})`,
      type: 'system',
      timestamp: new Date()
    });
  }
  
  return this.save();
};

// Method to escalate chat
ChatSchema.methods.escalate = function(reason, escalatedBy) {
  this.status = 'escalated';
  this.priority = 'critical';
  this.crisis.escalationLevel = Math.min(this.crisis.escalationLevel + 1, 5);
  
  this.messages.push({
    senderId: null,
    content: `Chat escalated: ${reason}`,
    type: 'system',
    timestamp: new Date()
  });
  
  this.analytics.moderationActions++;
  
  return this.save();
};

// Method to close chat
ChatSchema.methods.closeChat = function(reason = 'completed', closedBy = null) {
  this.status = 'closed';
  this.metadata.closedAt = new Date();
  this.metadata.closedReason = reason;
  this.metadata.closedBy = closedBy;
  
  // Mark all participants as inactive
  this.participants.forEach(p => {
    if (p.isActive) {
      p.isActive = false;
      p.leftAt = new Date();
    }
  });
  
  this.messages.push({
    senderId: null,
    content: `Chat ended: ${reason}`,
    type: 'system',
    timestamp: new Date()
  });
  
  return this.save();
};

// Method to add reaction to message
ChatSchema.methods.addReaction = function(messageId, userId, emoji) {
  const message = this.messages.id(messageId);
  if (message) {
    // Remove existing reaction from this user
    message.reactions = message.reactions.filter(r => r.userId.toString() !== userId.toString());
    
    // Add new reaction
    message.reactions.push({
      userId,
      emoji,
      timestamp: new Date()
    });
    
    return this.save();
  }
  
  return Promise.resolve(this);
};

// Method to mark message as read
ChatSchema.methods.markMessageAsRead = function(messageId, userId) {
  const message = this.messages.id(messageId);
  if (message) {
    const existingRead = message.delivery.readBy.find(r => r.userId.toString() === userId.toString());
    if (!existingRead) {
      message.delivery.readBy.push({
        userId,
        readAt: new Date()
      });
      
      // Mark as read if all active participants have read
      const activeParticipants = this.participants.filter(p => p.isActive);
      if (message.delivery.readBy.length >= activeParticipants.length) {
        message.delivery.read = true;
        message.delivery.readAt = new Date();
      }
    }
    
    return this.save();
  }
  
  return Promise.resolve(this);
};

// Static method to find available rooms
ChatSchema.statics.findAvailableRooms = function(topic = null, userId = null) {
  const query = {
    status: 'active',
    'settings.allowJoining': true,
    $expr: { 
      $lt: [
        { $size: { $filter: { input: '$participants', cond: { $eq: ['$$this.isActive', true] } } } },
        '$settings.maxParticipants'
      ]
    }
  };
  
  if (topic) query.topic = topic;
  if (userId) query['participants.userId'] = { $ne: userId };
  
  return this.find(query)
    .populate('participants.userId', 'username trustScore avatar')
    .sort({ createdAt: -1 })
    .limit(10);
};

// Static method to get chat analytics
ChatSchema.statics.getChatAnalytics = function(days = 30) {
  const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  return this.aggregate([
    { $match: { createdAt: { $gte: fromDate } } },
    {
      $group: {
        _id: null,
        totalChats: { $sum: 1 },
        averageMessages: { $avg: '$analytics.totalMessages' },
        crisisChats: {
          $sum: { $cond: [{ $gt: ['$analytics.crisisAlertsTriggered', 0] }, 1, 0] }
        },
        completedChats: {
          $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] }
        }
      }
    }
  ]);
};

// Pre-save middleware
ChatSchema.pre('save', function(next) {
  // Update unique participants count
  this.analytics.uniqueParticipants = this.participants.length;
  
  // Auto-close expired chats
  if (this.status === 'active' && this.settings.autoCloseAfterHours > 0) {
    const hoursElapsed = (Date.now() - this.createdAt) / (1000 * 60 * 60);
    if (hoursElapsed >= this.settings.autoCloseAfterHours) {
      this.status = 'closed';
      this.metadata.closedAt = new Date();
      this.metadata.closedReason = 'timeout';
    }
  }
  
  next();
});

// Post-save middleware
ChatSchema.post('save', async function(doc) {
  // Update user stats when chat is completed
  if (doc.status === 'closed' && doc.metadata.closedReason === 'completed') {
    try {
      const User = require('./User');
      
      for (const participant of doc.participants) {
        await User.findByIdAndUpdate(participant.userId, {
          $inc: { 'stats.totalSessions': 1 }
        });
      }
    } catch (error) {
      console.error('Error updating user stats:', error);
    }
  }
});

module.exports = mongoose.model('Chat', ChatSchema);
