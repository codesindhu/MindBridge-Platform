const mongoose = require('mongoose');

const CrisisAlertSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  chatId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat',
    index: true
  },
  roomId: {
    type: String,
    index: true
  },
  messageContent: {
    type: String,
    required: [true, 'Message content is required'],
    maxlength: [2000, 'Message content cannot exceed 2000 characters']
  },
  type: {
    type: String,
    enum: ['self_harm', 'suicide_ideation', 'severe_distress', 'immediate_danger', 'other'],
    required: true,
    default: 'other'
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    required: true,
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['active', 'in_progress', 'resolved', 'false_positive', 'escalated'],
    default: 'active',
    index: true
  },
  priority: {
    type: Number,
    min: 1,
    max: 5,
    default: function() {
      const priorityMap = { low: 1, medium: 2, high: 4, critical: 5 };
      return priorityMap[this.severity] || 2;
    }
  },
  detectionMethod: {
    type: String,
    enum: ['ai_sentiment', 'keyword_match', 'user_report', 'moderator_flag', 'behavioral_pattern'],
    required: true,
    default: 'ai_sentiment'
  },
  sentimentData: {
    polarity: {
      type: Number,
      min: -1,
      max: 1,
      default: 0
    },
    crisisScore: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      default: 0
    },
    indicators: [{
      type: String,
      maxlength: [100, 'Indicator cannot exceed 100 characters']
    }],
    contextFactors: [String]
  },
  location: {
    type: {
      type: String,
      enum: ['Point']
    },
    coordinates: [Number], // [longitude, latitude]
    city: String,
    country: String,
    timezone: String
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  assignedAt: Date,
  respondedAt: Date,
  resolvedAt: Date,
  responseTime: {
    type: Number, // seconds
    min: 0
  },
  actions: [{
    type: {
      type: String,
      enum: ['assessment', 'contact_attempt', 'escalation', 'resource_provided', 'follow_up', 'resolution'],
      required: true
    },
    description: {
      type: String,
      required: true,
      maxlength: [500, 'Action description cannot exceed 500 characters']
    },
    takenBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    outcome: {
      type: String,
      enum: ['successful', 'unsuccessful', 'partial', 'pending'],
      default: 'pending'
    },
    notes: {
      type: String,
      maxlength: [1000, 'Action notes cannot exceed 1000 characters']
    }
  }],
  contacts: [{
    method: {
      type: String,
      enum: ['chat', 'email', 'phone', 'emergency_services', 'family', 'professional'],
      required: true
    },
    contactedAt: {
      type: Date,
      default: Date.now
    },
    contactedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    successful: {
      type: Boolean,
      default: false
    },
    response: String,
    notes: {
      type: String,
      maxlength: [500, 'Contact notes cannot exceed 500 characters']
    }
  }],
  resources: [{
    type: {
      type: String,
      enum: ['hotline', 'website', 'app', 'local_service', 'emergency_contact', 'therapy'],
      required: true
    },
    name: {
      type: String,
      required: true,
      maxlength: [200, 'Resource name cannot exceed 200 characters']
    },
    url: String,
    phone: String,
    description: {
      type: String,
      maxlength: [500, 'Resource description cannot exceed 500 characters']
    },
    providedAt: {
      type: Date,
      default: Date.now
    },
    providedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    accessed: {
      type: Boolean,
      default: false
    },
    helpful: {
      type: Boolean
    }
  }],
  followUps: [{
    scheduledFor: {
      type: Date,
      required: true
    },
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: Date,
    completedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    outcome: {
      type: String,
      enum: ['improved', 'stable', 'declined', 'no_contact'],
      default: 'stable'
    },
    notes: {
      type: String,
      maxlength: [1000, 'Follow-up notes cannot exceed 1000 characters']
    },
    nextAction: {
      type: String,
      enum: ['continue_monitoring', 'schedule_followup', 'escalate', 'close_case'],
      default: 'continue_monitoring'
    }
  }],
  escalation: {
    isEscalated: {
      type: Boolean,
      default: false
    },
    escalatedTo: {
      type: String,
      enum: ['senior_moderator', 'crisis_team', 'emergency_services', 'mental_health_professional']
    },
    escalatedAt: Date,
    escalatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reason: {
      type: String,
      maxlength: [500, 'Escalation reason cannot exceed 500 characters']
    },
    externalReferenceId: String
  },
  outcome: {
    result: {
      type: String,
      enum: ['crisis_averted', 'professional_help_sought', 'ongoing_support', 'false_alarm', 'no_response', 'escalated'],
      default: 'ongoing_support'
    },
    userSafe: {
      type: Boolean
    },
    userEngaged: {
      type: Boolean,
      default: false
    },
    professionalHelpSought: {
      type: Boolean,
      default: false
    },
    satisfactionRating: {
      type: Number,
      min: 1,
      max: 5
    },
    feedback: {
      type: String,
      maxlength: [1000, 'Feedback cannot exceed 1000 characters']
    }
  },
  metadata: {
    detectionAccuracy: {
      type: Number, // For ML model improvement
      min: 0,
      max: 1
    },
    falsePositive: {
      type: Boolean,
      default: false
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewedAt: Date,
    tags: [String],
    internalNotes: [{
      note: {
        type: String,
        maxlength: [1000, 'Internal note cannot exceed 1000 characters']
      },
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

// Indexes for performance and queries
CrisisAlertSchema.index({ userId: 1, createdAt: -1 });
CrisisAlertSchema.index({ status: 1, priority: -1 });
CrisisAlertSchema.index({ assignedTo: 1, status: 1 });
CrisisAlertSchema.index({ severity: 1, createdAt: -1 });
CrisisAlertSchema.index({ 'escalation.isEscalated': 1 });
CrisisAlertSchema.index({ createdAt: -1 });

// Compound indexes for complex queries
CrisisAlertSchema.index({ status: 1, severity: 1, createdAt: -1 });
CrisisAlertSchema.index({ assignedTo: 1, status: 1, priority: -1 });

// Virtual for time since creation
CrisisAlertSchema.virtual('timeElapsed').get(function() {
  return Date.now() - this.createdAt.getTime();
});

// Virtual for response time in human readable format
CrisisAlertSchema.virtual('responseTimeFormatted').get(function() {
  if (!this.responseTime) return 'No response yet';
  
  const minutes = Math.floor(this.responseTime / 60);
  const seconds = this.responseTime % 60;
  
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
});

// Virtual for risk assessment
CrisisAlertSchema.virtual('riskAssessment').get(function() {
  let riskScore = 0;
  
  // Base severity score
  const severityScores = { low: 1, medium: 2, high: 3, critical: 4 };
  riskScore += severityScores[this.severity] || 2;
  
  // Crisis score from sentiment analysis
  if (this.sentimentData?.crisisScore) {
    riskScore += this.sentimentData.crisisScore * 2;
  }
  
  // Number of crisis indicators
  if (this.sentimentData?.indicators) {
    riskScore += Math.min(this.sentimentData.indicators.length * 0.5, 2);
  }
  
  // Time factor (older alerts may need more urgent attention)
  const hoursElapsed = this.timeElapsed / (1000 * 60 * 60);
  if (hoursElapsed > 4) riskScore += 1;
  if (hoursElapsed > 12) riskScore += 1;
  
  if (riskScore >= 6) return 'critical';
  if (riskScore >= 4) return 'high';
  if (riskScore >= 2) return 'medium';
  return 'low';
});

// Virtual for SLA compliance
CrisisAlertSchema.virtual('slaCompliant').get(function() {
  if (!this.respondedAt) return false;
  
  const responseTime = (this.respondedAt - this.createdAt) / 1000; // seconds
  
  // SLA targets based on severity
  const slaTargets = {
    critical: 300, // 5 minutes
    high: 900,     // 15 minutes
    medium: 1800,  // 30 minutes
    low: 3600      // 1 hour
  };
  
  return responseTime <= (slaTargets[this.severity] || 1800);
});

// Method to assign alert to moderator
CrisisAlertSchema.methods.assignTo = function(moderatorId) {
  this.assignedTo = moderatorId;
  this.assignedAt = new Date();
  this.status = 'in_progress';
  
  return this.save();
};

// Method to add action
CrisisAlertSchema.methods.addAction = function(actionData) {
  this.actions.push({
    ...actionData,
    timestamp: new Date()
  });
  
  return this.save();
};

// Method to record contact attempt
CrisisAlertSchema.methods.recordContact = function(contactData) {
  this.contacts.push({
    ...contactData,
    contactedAt: new Date()
  });
  
  // Update responded time if this is the first response
  if (!this.respondedAt) {
    this.respondedAt = new Date();
    this.responseTime = Math.floor((this.respondedAt - this.createdAt) / 1000);
  }
  
  return this.save();
};

// Method to escalate alert
CrisisAlertSchema.methods.escalate = function(escalationData) {
  this.escalation = {
    isEscalated: true,
    escalatedAt: new Date(),
    ...escalationData
  };
  
  this.status = 'escalated';
  this.priority = Math.min(this.priority + 1, 5);
  
  return this.save();
};

// Method to resolve alert
CrisisAlertSchema.methods.resolve = function(outcomeData) {
  this.status = 'resolved';
  this.resolvedAt = new Date();
  
  if (outcomeData) {
    this.outcome = { ...this.outcome, ...outcomeData };
  }
  
  return this.save();
};

// Method to schedule follow-up
CrisisAlertSchema.methods.scheduleFollowUp = function(followUpData) {
  this.followUps.push({
    ...followUpData,
    completed: false
  });
  
  return this.save();
};

// Static method to get alerts requiring attention
CrisisAlertSchema.statics.getAlertsRequiringAttention = function() {
  return this.find({
    status: { $in: ['active', 'in_progress'] },
    $or: [
      { assignedTo: { $exists: false } }, // Unassigned alerts
      { 
        createdAt: { 
          $lt: new Date(Date.now() - 30 * 60 * 1000) // Older than 30 minutes
        },
        respondedAt: { $exists: false }
      }
    ]
  })
  .populate('userId', 'username email')
  .populate('assignedTo', 'username email')
  .sort({ priority: -1, createdAt: 1 });
};

// Static method to get overdue follow-ups
CrisisAlertSchema.statics.getOverdueFollowUps = function() {
  return this.find({
    'followUps.scheduledFor': { $lt: new Date() },
    'followUps.completed': false
  })
  .populate('userId', 'username email')
  .populate('followUps.completedBy', 'username email');
};

// Static method for analytics
CrisisAlertSchema.statics.getAnalytics = function(days = 30) {
  const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  return this.aggregate([
    { $match: { createdAt: { $gte: fromDate } } },
    {
      $group: {
        _id: null,
        totalAlerts: { $sum: 1 },
        averageResponseTime: { $avg: '$responseTime' },
        alertsBySeverity: {
          $push: '$severity'
        },
        alertsByStatus: {
          $push: '$status'
        },
        escalationRate: {
          $avg: { $cond: ['$escalation.isEscalated', 1, 0] }
        },
        slaCompliance: {
          $avg: { $cond: [{ $lte: ['$responseTime', 1800] }, 1, 0] }
        }
      }
    }
  ]);
};

// Pre-save middleware to set priority based on severity
CrisisAlertSchema.pre('save', function(next) {
  if (this.isModified('severity')) {
    const priorityMap = { low: 1, medium: 2, high: 4, critical: 5 };
    this.priority = priorityMap[this.severity] || 2;
  }
  
  next();
});

// Post-save middleware to trigger notifications
CrisisAlertSchema.post('save', async function(doc) {
  // This would integrate with your notification system
  if (doc.isNew && doc.severity === 'critical') {
    // Trigger immediate notifications for critical alerts
    console.log(`CRITICAL ALERT: ${doc._id} - Immediate attention required`);
  }
});

module.exports = mongoose.model('CrisisAlert', CrisisAlertSchema);
