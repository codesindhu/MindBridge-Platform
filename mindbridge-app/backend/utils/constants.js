/**
 * Application-wide constants and configuration
 */

module.exports = {
  // HTTP Status Codes
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE_ENTITY: 422,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_SERVER_ERROR: 500,
    SERVICE_UNAVAILABLE: 503
  },

  // API Response Messages
  MESSAGES: {
    SUCCESS: {
      USER_CREATED: 'User created successfully',
      USER_UPDATED: 'User updated successfully',
      USER_DELETED: 'User deleted successfully',
      LOGIN_SUCCESS: 'Login successful',
      LOGOUT_SUCCESS: 'Logout successful',
      PASSWORD_CHANGED: 'Password changed successfully',
      EMAIL_SENT: 'Email sent successfully',
      CHAT_CREATED: 'Chat room created successfully',
      CHAT_JOINED: 'Joined chat room successfully',
      MESSAGE_SENT: 'Message sent successfully',
      MOOD_RECORDED: 'Mood entry recorded successfully',
      PROFILE_UPDATED: 'Profile updated successfully',
      PREFERENCES_UPDATED: 'Preferences updated successfully'
    },
    ERROR: {
      USER_NOT_FOUND: 'User not found',
      USER_EXISTS: 'User already exists',
      INVALID_CREDENTIALS: 'Invalid email or password',
      INVALID_TOKEN: 'Invalid or expired token',
      UNAUTHORIZED: 'Access denied - Authentication required',
      FORBIDDEN: 'Access denied - Insufficient permissions',
      CHAT_NOT_FOUND: 'Chat room not found',
      MESSAGE_NOT_FOUND: 'Message not found',
      VALIDATION_ERROR: 'Validation failed',
      SERVER_ERROR: 'Internal server error',
      RATE_LIMIT: 'Too many requests, please try again later',
      SERVICE_UNAVAILABLE: 'Service temporarily unavailable',
      INVALID_INPUT: 'Invalid input provided',
      RESOURCE_NOT_FOUND: 'Resource not found',
      OPERATION_FAILED: 'Operation failed',
      DATABASE_ERROR: 'Database operation failed',
      NETWORK_ERROR: 'Network error occurred'
    }
  },

  // User-related constants
  USER: {
    MIN_USERNAME_LENGTH: 3,
    MAX_USERNAME_LENGTH: 20,
    MIN_PASSWORD_LENGTH: 8,
    MAX_PASSWORD_LENGTH: 128,
    MAX_BIO_LENGTH: 500,
    MAX_INTERESTS: 10,
    DEFAULT_TRUST_SCORE: 50,
    TRUST_SCORE: {
      MIN: 0,
      MAX: 100,
      HELPFUL_VOTE: 2,
      UNHELPFUL_VOTE: -1,
      REPORTED: -10,
      CRISIS_HELP: 5,
      INAPPROPRIATE: -5,
      SUCCESSFUL_SESSION: 3,
      COMPLETED_PROFILE: 5
    },
    ROLES: {
      USER: 'user',
      MODERATOR: 'moderator',
      ADMIN: 'admin',
      SUPER_ADMIN: 'super_admin'
    },
    STATUS: {
      ONLINE: 'online',
      AWAY: 'away',
      BUSY: 'busy',
      OFFLINE: 'offline',
      INVISIBLE: 'invisible'
    }
  },

  // JWT Configuration
  JWT: {
    ACCESS_TOKEN_EXPIRES: '15m',
    REFRESH_TOKEN_EXPIRES: '7d',
    RESET_TOKEN_EXPIRES: '1h',
    VERIFICATION_TOKEN_EXPIRES: '24h',
    ALGORITHM: 'HS256'
  },

  // Chat Configuration
  CHAT: {
    MAX_MESSAGE_LENGTH: 2000,
    MAX_PARTICIPANTS: 20,
    DEFAULT_MAX_PARTICIPANTS: 2,
    AUTO_CLOSE_HOURS: 24,
    MESSAGE_TYPES: {
      TEXT: 'text',
      EMOJI: 'emoji',
      SYSTEM: 'system',
      CRISIS_ALERT: 'crisis_alert',
      RESOURCE: 'resource',
      IMAGE: 'image',
      FILE: 'file'
    },
    ROOM_STATUSES: {
      ACTIVE: 'active',
      PAUSED: 'paused',
      CLOSED: 'closed',
      ESCALATED: 'escalated',
      ARCHIVED: 'archived'
    },
    PRIORITIES: {
      LOW: 'low',
      MEDIUM: 'medium',
      HIGH: 'high',
      CRITICAL: 'critical'
    },
    TYPES: {
      PEER_TO_PEER: 'peer_to_peer',
      GROUP_SUPPORT: 'group_support',
      CRISIS_INTERVENTION: 'crisis_intervention',
      MODERATED: 'moderated',
      GUIDED_SESSION: 'guided_session'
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
    GENERAL: 'general',
    GRIEF: 'grief',
    ADDICTION: 'addiction',
    TRAUMA: 'trauma'
  },

  // Crisis Detection
  CRISIS: {
    SENTIMENT_THRESHOLD: -0.7,
    CRISIS_SCORE_THRESHOLD: 0.3,
    HIGH_RISK_THRESHOLD: 0.6,
    CRITICAL_THRESHOLD: 0.8,
    RESPONSE_TIME_TARGET: 30, // seconds
    MAX_RESPONSE_TIME: 300, // 5 minutes
    SEVERITIES: {
      LOW: 'low',
      MEDIUM: 'medium',
      HIGH: 'high',
      CRITICAL: 'critical'
    },
    ALERT_STATUSES: {
      ACTIVE: 'active',
      IN_PROGRESS: 'in_progress',
      RESOLVED: 'resolved',
      FALSE_POSITIVE: 'false_positive',
      ESCALATED: 'escalated'
    }
  },

  // Mood Tracking
  MOOD: {
    SCALE: {
      MIN: 1,
      MAX: 10
    },
    EMOTIONS: [
      'happy', 'sad', 'anxious', 'angry', 'confused',
      'excited', 'frustrated', 'calm', 'overwhelmed', 'grateful',
      'lonely', 'hopeful', 'disappointed', 'proud', 'scared',
      'content', 'restless', 'peaceful', 'worried', 'optimistic'
    ],
    COMMON_TRIGGERS: [
      'work', 'relationships', 'family', 'health', 'finances',
      'social media', 'news', 'weather', 'sleep', 'exercise',
      'medication', 'therapy', 'social events', 'deadlines', 'conflicts'
    ],
    CATEGORIES: {
      EXCELLENT: 'excellent', // 8-10
      GOOD: 'good',          // 6-7
      NEUTRAL: 'neutral',    // 4-5
      POOR: 'poor',         // 2-3
      VERY_POOR: 'very_poor' // 1
    }
  },

  // Notification Types & Priorities
  NOTIFICATIONS: {
    TYPES: {
      CHAT_MESSAGE: 'chat_message',
      CRISIS_ALERT: 'crisis_alert',
      MOOD_REMINDER: 'mood_reminder',
      PEER_REQUEST: 'peer_request',
      MATCH_FOUND: 'match_found',
      SESSION_REMINDER: 'session_reminder',
      SYSTEM_UPDATE: 'system_update',
      MODERATION_ACTION: 'moderation_action',
      WELCOME: 'welcome',
      PASSWORD_RESET: 'password_reset'
    },
    PRIORITIES: {
      LOW: 'low',
      NORMAL: 'normal',
      HIGH: 'high',
      CRITICAL: 'critical',
      URGENT: 'urgent'
    },
    CHANNELS: {
      EMAIL: 'email',
      PUSH: 'push',
      SMS: 'sms',
      IN_APP: 'in_app',
      WEBSOCKET: 'websocket'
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
    },
    PASSWORD_RESET: {
      WINDOW_MS: 60 * 60 * 1000, // 1 hour
      MAX_ATTEMPTS: 3
    },
    FILE_UPLOAD: {
      WINDOW_MS: 60 * 60 * 1000, // 1 hour
      MAX_UPLOADS: 20
    }
  },

  // File Upload Configuration
  UPLOAD: {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    MAX_IMAGE_SIZE: 5 * 1024 * 1024,  // 5MB
    ALLOWED_IMAGE_TYPES: [
      'image/jpeg', 'image/jpg', 'image/png', 
      'image/gif', 'image/webp'
    ],
    ALLOWED_FILE_TYPES: [
      'application/pdf', 'text/plain', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ],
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
      QUARTER: 'quarter',
      YEAR: 'year'
    },
    METRICS: {
      USER_GROWTH: 'user_growth',
      SESSION_QUALITY: 'session_quality',
      CRISIS_TRENDS: 'crisis_trends',
      MOOD_PATTERNS: 'mood_patterns',
      ENGAGEMENT: 'engagement'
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

  // Email Configuration
  EMAIL: {
    TYPES: {
      WELCOME: 'welcome',
      CRISIS_ALERT: 'crisis_alert',
      PASSWORD_RESET: 'password_reset',
      ACCOUNT_VERIFICATION: 'account_verification',
      WEEKLY_SUMMARY: 'weekly_summary',
      NOTIFICATION: 'notification'
    },
    SENDER: {
      NAME: 'MindBridge Support',
      ADDRESS: 'support@mindbridge.app'
    }
  },

  // Security Configuration
  SECURITY: {
    BCRYPT_ROUNDS: 12,
    SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
    LOGIN_ATTEMPTS: {
      MAX: 5,
      WINDOW: 15 * 60 * 1000, // 15 minutes
      LOCKOUT_TIME: 30 * 60 * 1000 // 30 minutes
    },
    PASSWORD_HISTORY: 5, // Remember last 5 passwords
    TWO_FACTOR: {
      WINDOW: 30, // seconds
      BACKUP_CODES: 10
    }
  },

  // Database Configuration
  DATABASE: {
    CONNECTION_TIMEOUT: 30000,
    MAX_CONNECTIONS: 10,
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000,
    INDEXES: {
      USER_EMAIL: 'user_email_idx',
      USER_USERNAME: 'user_username_idx',
      CHAT_ROOM_ID: 'chat_room_id_idx',
      MESSAGE_TIMESTAMP: 'message_timestamp_idx'
    }
  },

  // Validation Patterns
  REGEX: {
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    USERNAME: /^[a-zA-Z0-9_-]+$/,
    PHONE: /^\+?[\d\s\-\(\)]+$/,
    URL: /^https?:\/\/.+/,
    PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    SLUG: /^[a-z0-9-]+$/
  },

  // Cache Configuration
  CACHE: {
    TTL: {
      SHORT: 300,    // 5 minutes
      MEDIUM: 1800,  // 30 minutes
      LONG: 3600,    // 1 hour
      DAILY: 86400   // 24 hours
    },
    KEYS: {
      USER_PROFILE: 'user:profile:',
      CHAT_MESSAGES: 'chat:messages:',
      MOOD_ANALYTICS: 'mood:analytics:',
      CRISIS_ALERTS: 'crisis:alerts',
      SYSTEM_STATS: 'system:stats'
    }
  },

  // External Services
  EXTERNAL_SERVICES: {
    SENTIMENT_ANALYSIS: {
      TIMEOUT: 10000, // 10 seconds
      MAX_RETRIES: 3
    },
    EMAIL_SERVICE: {
      TIMEOUT: 30000, // 30 seconds
      MAX_RETRIES: 2
    },
    SMS_SERVICE: {
      TIMEOUT: 15000, // 15 seconds
      MAX_RETRIES: 2
    }
  },

  // Application Limits
  LIMITS: {
    MAX_SESSIONS_PER_USER: 5,
    MAX_ACTIVE_CHATS: 3,
    MAX_DAILY_MOOD_ENTRIES: 10,
    MAX_CRISIS_ALERTS_PER_DAY: 5,
    MAX_SEARCH_RESULTS: 50,
    MAX_EXPORT_RECORDS: 10000
  },

  // Feature Flags
  FEATURES: {
    MOOD_TRACKING: true,
    CRISIS_DETECTION: true,
    PEER_MATCHING: true,
    EMAIL_NOTIFICATIONS: true,
    SMS_NOTIFICATIONS: false,
    VIDEO_CHAT: false,
    FILE_SHARING: true,
    ANALYTICS_DASHBOARD: true,
    TWO_FACTOR_AUTH: false
  },

  // Error Codes
  ERROR_CODES: {
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    AUTHENTICATION_ERROR: 'AUTH_ERROR',
    AUTHORIZATION_ERROR: 'AUTHZ_ERROR',
    NOT_FOUND_ERROR: 'NOT_FOUND',
    CONFLICT_ERROR: 'CONFLICT',
    RATE_LIMIT_ERROR: 'RATE_LIMIT',
    INTERNAL_ERROR: 'INTERNAL_ERROR',
    SERVICE_ERROR: 'SERVICE_ERROR',
    NETWORK_ERROR: 'NETWORK_ERROR',
    DATABASE_ERROR: 'DATABASE_ERROR'
  }
};
