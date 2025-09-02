// Application-wide constants
const CONSTANTS = {
  // JWT Configuration
  JWT: {
    EXPIRES_IN: '7d',
    REFRESH_EXPIRES_IN: '30d',
    ALGORITHM: 'HS256'
  },

  // User Constants
  USER: {
    MIN_USERNAME_LENGTH: 3,
    MAX_USERNAME_LENGTH: 20,
    MIN_PASSWORD_LENGTH: 6,
    MAX_BIO_LENGTH: 500,
    DEFAULT_TRUST_SCORE: 50,
    TRUST_SCORE: {
      MIN: 0,
      MAX: 100,
      HELPFUL_VOTE: 2,
      REPORTED: -10,
      CRISIS_HELP: 5,
      INAPPROPRIATE: -5
    }
  },

  // Chat Configuration
  CHAT: {
    MAX_MESSAGE_LENGTH: 1000,
    MAX_PARTICIPANTS: 10,
    DEFAULT_MAX_PARTICIPANTS: 2,
    AUTO_CLOSE_HOURS: 24,
    MESSAGE_TYPES: {
      TEXT: 'text',
      EMOJI: 'emoji',
      SYSTEM: 'system',
      CRISIS_ALERT: 'crisis_alert'
    },
    ROOM_STATUSES: {
      ACTIVE: 'active',
      PAUSED: 'paused',
      CLOSED: 'closed',
      ESCALATED: 'escalated'
    },
    PRIORITIES: {
      LOW: 'low',
      MEDIUM: 'medium',
      HIGH: 'high',
      CRITICAL: 'critical'
    }
  },

  // Mental Health Topics
  TOPICS: {
    ANXIETY: 'anxiety',
    DEPRESSION: 'depression',
    STRESS: 'stress',
    RELATIONSHIPS: 'relationships',
    WORK: 'work',
    FAMILY: 'family',
    CRISIS: 'crisis',
    GENERAL: 'general'
  },

  // Crisis Detection
  CRISIS: {
    SENTIMENT_THRESHOLD: -0.7,
    CRISIS_SCORE_THRESHOLD: 0.3,
    RESPONSE_TIME_TARGET: 30, // seconds
    ESCALATION_KEYWORDS: [
      'suicide', 'kill myself', 'end my life', 'want to die',
      'not worth living', 'hurt myself', 'self harm', 'overdose',
      'hopeless', 'worthless', 'burden', 'better off dead'
    ]
  },

  // Mood Tracking
  MOOD: {
    SCALE: {
      MIN: 1,
      MAX: 10
    },
    EMOTIONS: [
      'happy', 'sad', 'anxious', 'angry', 'confused',
      'excited', 'frustrated', 'calm', 'overwhelmed', 'grateful'
    ],
    COMMON_TRIGGERS: [
      'work', 'relationships', 'family', 'health', 'finances',
      'social media', 'news', 'weather', 'sleep', 'exercise'
    ]
  },

  // Notification Types
  NOTIFICATIONS: {
    TYPES: {
      CHAT_MESSAGE: 'chat_message',
      CRISIS_ALERT: 'crisis_alert',
      MOOD_REMINDER: 'mood_reminder',
      PEER_REQUEST: 'peer_request',
      SYSTEM_UPDATE: 'system_update',
      MODERATION_ACTION: 'moderation_action'
    },
    PRIORITIES: {
      LOW: 'low',
      MEDIUM: 'medium',
      HIGH: 'high',
      URGENT: 'urgent'
    }
  },

  // Rate Limiting
  RATE_LIMITS: {
    LOGIN: {
      WINDOW_MS: 15 * 60 * 1000, // 15 minutes
      MAX_ATTEMPTS: 5
    },
    REGISTER: {
      WINDOW_MS: 60 * 60 * 1000, // 1 hour
      MAX_ATTEMPTS: 3
    },
    CHAT_MESSAGE: {
      WINDOW_MS: 60 * 1000, // 1 minute
      MAX_MESSAGES: 20
    },
    MOOD_ENTRY: {
      WINDOW_MS: 60 * 60 * 1000, // 1 hour
      MAX_ENTRIES: 10
    }
  },

  // File Upload
  UPLOAD: {
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    AVATAR_SIZES: {
      THUMBNAIL: 50,
      SMALL: 100,
      MEDIUM: 200,
      LARGE: 400
    }
  },

  // Analytics Time Periods
  ANALYTICS: {
    TIME_PERIODS: {
      HOUR: 'hour',
      DAY: 'day',
      WEEK: 'week',
      MONTH: 'month',
      YEAR: 'year'
    },
    CHART_COLORS: {
      PRIMARY: '#0ea5e9',
      SECONDARY: '#a855f7',
      SUCCESS: '#10b981',
      WARNING: '#f59e0b',
      DANGER: '#ef4444',
      INFO: '#3b82f6'
    }
  },

  // Email Templates
  EMAIL: {
    TYPES: {
      WELCOME: 'welcome',
      CRISIS_ALERT: 'crisis_alert',
      PASSWORD_RESET: 'password_reset',
      ACCOUNT_VERIFICATION: 'account_verification',
      WEEKLY_SUMMARY: 'weekly_summary'
    }
  },

  // API Response Messages
  MESSAGES: {
    SUCCESS: {
      USER_CREATED: 'User created successfully',
      USER_UPDATED: 'User updated successfully',
      LOGIN_SUCCESS: 'Login successful',
      LOGOUT_SUCCESS: 'Logout successful',
      CHAT_CREATED: 'Chat room created successfully',
      MESSAGE_SENT: 'Message sent successfully',
      MOOD_RECORDED: 'Mood entry recorded successfully'
    },
    ERROR: {
      USER_NOT_FOUND: 'User not found',
      INVALID_CREDENTIALS: 'Invalid email or password',
      USER_EXISTS: 'User already exists',
      CHAT_NOT_FOUND: 'Chat room not found',
      UNAUTHORIZED: 'Access denied',
      VALIDATION_ERROR: 'Validation failed',
      SERVER_ERROR: 'Internal server error',
      RATE_LIMIT: 'Too many requests, please try again later'
    }
  },

  // User Roles and Permissions
  ROLES: {
    USER: 'user',
    MODERATOR: 'moderator',
    ADMIN: 'admin',
    SUPER_ADMIN: 'super_admin'
  },

  PERMISSIONS: {
    READ_CHATS: 'read_chats',
    MODERATE_CHATS: 'moderate_chats',
    BAN_USERS: 'ban_users',
    ACCESS_ANALYTICS: 'access_analytics',
    MANAGE_USERS: 'manage_users',
    SYSTEM_CONFIG: 'system_config'
  }
};

// Environment-specific constants
const ENV_CONSTANTS = {
  development: {
    LOG_LEVEL: 'debug',
    ENABLE_CORS: true,
    TRUST_PROXY: false
  },
  production: {
    LOG_LEVEL: 'info',
    ENABLE_CORS: true,
    TRUST_PROXY: true
  },
  test: {
    LOG_LEVEL: 'silent',
    ENABLE_CORS: false,
    TRUST_PROXY: false
  }
};

module.exports = {
  ...CONSTANTS,
  ENV_CONSTANTS
};
