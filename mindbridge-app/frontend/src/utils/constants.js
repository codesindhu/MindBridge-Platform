/**
 * Application constants for MindBridge platform
 * Centralized configuration and constant values
 */

// Application Information
export const APP_INFO = {
  NAME: 'MindBridge',
  VERSION: '1.0.0',
  DESCRIPTION: 'Peer-to-peer mental health support platform',
  CONTACT_EMAIL: 'support@mindbridge.app',
  WEBSITE: 'https://mindbridge.app',
  TERMS_URL: 'https://mindbridge.app/terms',
  PRIVACY_URL: 'https://mindbridge.app/privacy',
  GUIDELINES_URL: 'https://mindbridge.app/guidelines',
};

// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
  SOCKET_URL: process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000',
};

// Authentication Constants
export const AUTH_CONSTANTS = {
  TOKEN_KEY: 'mindbridge_access_token',
  REFRESH_TOKEN_KEY: 'mindbridge_refresh_token',
  USER_KEY: 'mindbridge_user_data',
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
  REFRESH_THRESHOLD: 5 * 60 * 1000, // 5 minutes
  
  ROLES: {
    USER: 'user',
    MODERATOR: 'moderator',
    ADMIN: 'admin',
    SUPER_ADMIN: 'super_admin',
  },
  
  PERMISSIONS: {
    // User permissions
    CREATE_POST: 'create_post',
    EDIT_OWN_POST: 'edit_own_post',
    DELETE_OWN_POST: 'delete_own_post',
    
    // Chat permissions
    JOIN_CHAT: 'join_chat',
    SEND_MESSAGE: 'send_message',
    EDIT_OWN_MESSAGE: 'edit_own_message',
    DELETE_OWN_MESSAGE: 'delete_own_message',
    
    // Moderation permissions
    MODERATE_CONTENT: 'moderate_content',
    BAN_USER: 'ban_user',
    VIEW_REPORTS: 'view_reports',
    
    // Admin permissions
    MANAGE_USERS: 'manage_users',
    VIEW_ANALYTICS: 'view_analytics',
    SYSTEM_SETTINGS: 'system_settings',
    
    // Crisis permissions
    RESPOND_CRISIS: 'respond_crisis',
    VIEW_CRISIS_ALERTS: 'view_crisis_alerts',
  },

  PASSWORD_REQUIREMENTS: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 128,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SPECIAL_CHARS: false,
    FORBIDDEN_PASSWORDS: [
      'password', '12345678', 'qwerty123', 'admin123', 'password123'
    ],
  },
};

// User Status Constants
export const USER_STATUS = {
  ONLINE: 'online',
  AWAY: 'away',
  BUSY: 'busy',
  INVISIBLE: 'invisible',
  OFFLINE: 'offline',
};

export const USER_FLAGS = {
  EMAIL_VERIFIED: 'email_verified',
  PHONE_VERIFIED: 'phone_verified',
  PROFILE_COMPLETE: 'profile_complete',
  TERMS_ACCEPTED: 'terms_accepted',
  IS_SUSPENDED: 'is_suspended',
  IS_BANNED: 'is_banned',
  IS_VERIFIED_SUPPORTER: 'is_verified_supporter',
};

// Mood Tracking Constants
export const MOOD_CONSTANTS = {
  SCALE_MIN: 1,
  SCALE_MAX: 10,
  
  MOOD_LEVELS: {
    VERY_POOR: { min: 1, max: 2, label: 'Very Poor', color: '#ef4444' },
    POOR: { min: 3, max: 3, label: 'Poor', color: '#f97316' },
    BELOW_AVERAGE: { min: 4, max: 5, label: 'Below Average', color: '#eab308' },
    AVERAGE: { min: 6, max: 7, label: 'Good', color: '#22c55e' },
    GREAT: { min: 8, max: 9, label: 'Great', color: '#3b82f6' },
    EXCELLENT: { min: 10, max: 10, label: 'Excellent', color: '#8b5cf6' },
  },

  EMOTIONS: [
    'happy', 'sad', 'anxious', 'angry', 'excited', 'calm', 
    'frustrated', 'grateful', 'lonely', 'hopeful', 'overwhelmed', 
    'confused', 'content', 'worried', 'proud', 'disappointed',
    'stressed', 'peaceful', 'energetic', 'tired', 'motivated',
    'jealous', 'embarrassed', 'loved', 'guilty', 'relieved'
  ],

  TRIGGERS: [
    'work', 'relationships', 'family', 'health', 'finances', 
    'social_media', 'news', 'weather', 'sleep', 'exercise',
    'medication', 'therapy', 'school', 'friends', 'dating',
    'job_search', 'moving', 'holidays', 'anniversaries', 'loss'
  ],

  STREAK_MILESTONES: [7, 14, 30, 60, 100, 365],
  
  CHART_COLORS: {
    PRIMARY: '#667eea',
    SECONDARY: '#764ba2',
    SUCCESS: '#10b981',
    WARNING: '#f59e0b',
    DANGER: '#ef4444',
    INFO: '#3b82f6',
  },
};

// Chat Constants
export const CHAT_CONSTANTS = {
  MESSAGE_TYPES: {
    TEXT: 'text',
    IMAGE: 'image',
    FILE: 'file',
    EMOJI: 'emoji',
    SYSTEM: 'system',
    CRISIS_ALERT: 'crisis_alert',
  },

  ROOM_TYPES: {
    PEER_SUPPORT: 'peer_support',
    GROUP_SUPPORT: 'group_support',
    CRISIS_SUPPORT: 'crisis_support',
    PRIVATE_MESSAGE: 'private_message',
  },

  MESSAGE_LIMITS: {
    MAX_LENGTH: 2000,
    MAX_IMAGES: 5,
    MAX_FILES: 3,
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  },

  TYPING_TIMEOUT: 3000,
  MESSAGE_FETCH_LIMIT: 50,
  
  ROOM_LIMITS: {
    MAX_PARTICIPANTS: 50,
    MAX_NAME_LENGTH: 100,
    MAX_DESCRIPTION_LENGTH: 500,
  },

  BANNED_WORDS: [
    // This would be populated with actual moderation terms
    'spam', 'scam', 'harmful_content'
  ],

  REACTIONS: [
    '👍', '❤️', '😊', '😢', '😮', '😡', '🤝', '🙏', '💪', '🌟'
  ],
};

// Crisis Management Constants
export const CRISIS_CONSTANTS = {
  SEVERITY_LEVELS: {
    LOW: { value: 'low', color: '#eab308', priority: 1 },
    MEDIUM: { value: 'medium', color: '#f97316', priority: 2 },
    HIGH: { value: 'high', color: '#ef4444', priority: 3 },
    CRITICAL: { value: 'critical', color: '#dc2626', priority: 4 },
  },

  ALERT_STATUS: {
    PENDING: 'pending',
    ACKNOWLEDGED: 'acknowledged',
    IN_PROGRESS: 'in_progress',
    RESOLVED: 'resolved',
    ESCALATED: 'escalated',
  },

  CRISIS_KEYWORDS: [
    'suicide', 'self-harm', 'hurt myself', 'end it all', 'not worth living',
    'kill myself', 'better off dead', 'no point', 'give up', 'cant go on'
  ],

  RESPONSE_TIMES: {
    CRITICAL: 60000, // 1 minute
    HIGH: 300000, // 5 minutes
    MEDIUM: 900000, // 15 minutes
    LOW: 1800000, // 30 minutes
  },

  HOTLINES: {
    US: {
      SUICIDE_PREVENTION: '988',
      CRISIS_TEXT_LINE: '741741',
      EMERGENCY: '911',
    },
    UK: {
      SAMARITANS: '116 123',
      EMERGENCY: '999',
    },
    INTERNATIONAL: {
      EMERGENCY: '112',
    },
  },
};

// Notification Constants
export const NOTIFICATION_CONSTANTS = {
  TYPES: {
    INFO: 'info',
    SUCCESS: 'success',
    WARNING: 'warning',
    ERROR: 'error',
    CRISIS_ALERT: 'crisis_alert',
    NEW_MESSAGE: 'new_message',
    MATCH_FOUND: 'match_found',
    SYSTEM_ANNOUNCEMENT: 'system_announcement',
    MOOD_REMINDER: 'mood_reminder',
    FOLLOW_UP: 'follow_up',
  },

  PRIORITIES: {
    LOW: 1,
    NORMAL: 2,
    HIGH: 3,
    CRITICAL: 4,
  },

  CHANNELS: {
    IN_APP: 'in_app',
    EMAIL: 'email',
    PUSH: 'push',
    SMS: 'sms',
  },

  DEFAULT_PREFERENCES: {
    email: true,
    push: true,
    sound: true,
    crisis: true,
    newMatches: true,
    reminders: true,
    followUps: true,
  },
};

// Theme Constants
export const THEME_CONSTANTS = {
  THEMES: {
    LIGHT: 'light',
    DARK: 'dark',
    SYSTEM: 'system',
  },

  COLOR_SCHEMES: {
    DEFAULT: 'default',
    CALM: 'calm',
    FOCUS: 'focus',
    WARM: 'warm',
    HIGH_CONTRAST: 'high_contrast',
  },

  FONT_SIZES: {
    SMALL: 'small',
    MEDIUM: 'medium',
    LARGE: 'large',
    EXTRA_LARGE: 'extra_large',
  },

  BREAKPOINTS: {
    SM: '640px',
    MD: '768px',
    LG: '1024px',
    XL: '1280px',
    '2XL': '1536px',
  },
};

// File Upload Constants
export const FILE_CONSTANTS = {
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  ALLOWED_FILE_TYPES: [
    'application/pdf', 'text/plain', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ],
  
  MAX_SIZES: {
    IMAGE: 5 * 1024 * 1024, // 5MB
    FILE: 10 * 1024 * 1024, // 10MB
    AVATAR: 2 * 1024 * 1024, // 2MB
  },

  COMPRESSION: {
    IMAGE_QUALITY: 0.8,
    MAX_WIDTH: 1920,
    MAX_HEIGHT: 1080,
  },
};

// Analytics Constants
export const ANALYTICS_CONSTANTS = {
  METRICS: {
    PAGE_VIEW: 'page_view',
    BUTTON_CLICK: 'button_click',
    FORM_SUBMIT: 'form_submit',
    MOOD_ENTRY: 'mood_entry',
    CHAT_MESSAGE: 'chat_message',
    CRISIS_REPORT: 'crisis_report',
    USER_REGISTRATION: 'user_registration',
    USER_LOGIN: 'user_login',
  },

  CHART_TYPES: {
    LINE: 'line',
    BAR: 'bar',
    DOUGHNUT: 'doughnut',
    PIE: 'pie',
    AREA: 'area',
  },

  TIME_RANGES: {
    '7d': { label: 'Last 7 days', days: 7 },
    '30d': { label: 'Last 30 days', days: 30 },
    '90d': { label: 'Last 90 days', days: 90 },
    '1y': { label: 'Last year', days: 365 },
  },
};

// Validation Constants
export const VALIDATION_CONSTANTS = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^\+?[\d\s\-\(\)]{10,}$/,
  URL_REGEX: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
  USERNAME_REGEX: /^[a-zA-Z0-9_]{3,30}$/,
  
  USERNAME: {
    MIN_LENGTH: 3,
    MAX_LENGTH: 30,
    FORBIDDEN_USERNAMES: [
      'admin', 'root', 'administrator', 'moderator', 'support',
      'help', 'api', 'www', 'mail', 'ftp', 'mindbridge', 'system'
    ],
  },

  BIO_MAX_LENGTH: 500,
  CHAT_MESSAGE_MAX_LENGTH: 2000,
  ROOM_NAME_MAX_LENGTH: 100,
  DISPLAY_NAME_MAX_LENGTH: 50,

  PROFANITY_FILTER: {
    ENABLED: true,
    REPLACEMENT: '***',
    SEVERITY_LEVELS: ['mild', 'moderate', 'severe'],
  },
};

// Error Constants
export const ERROR_CONSTANTS = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  SESSION_EXPIRED: 'SESSION_EXPIRED',
  ACCESS_DENIED: 'ACCESS_DENIED',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  SERVER_ERROR: 'SERVER_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  RATE_LIMITED: 'RATE_LIMITED',

  MESSAGES: {
    NETWORK_ERROR: 'Network error. Please check your connection.',
    SESSION_EXPIRED: 'Your session has expired. Please log in again.',
    ACCESS_DENIED: 'You do not have permission to perform this action.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    SERVER_ERROR: 'Server error. Please try again later.',
    NOT_FOUND: 'The requested resource was not found.',
    RATE_LIMITED: 'Too many requests. Please slow down.',
  },
};

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN: 'Welcome back! 👋',
  REGISTER: 'Account created successfully! Please verify your email.',
  PROFILE_UPDATED: 'Profile updated successfully!',
  PASSWORD_CHANGED: 'Password changed successfully!',
  MOOD_SAVED: 'Mood entry saved! 📊',
  MESSAGE_SENT: 'Message sent!',
  CRISIS_REPORTED: 'Crisis report submitted. Help is on the way.',
  EMAIL_VERIFIED: 'Email verified successfully!',
  SETTINGS_SAVED: 'Settings saved successfully!',
};

// Loading States
export const LOADING_STATES = {
  IDLE: 'idle',
  PENDING: 'pending',
  SUCCESS: 'success',
  ERROR: 'error',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  // Authentication
  ACCESS_TOKEN: 'mindbridge_access_token',
  REFRESH_TOKEN: 'mindbridge_refresh_token',
  USER_DATA: 'mindbridge_user_data',
  REMEMBER_ME: 'mindbridge_remember_me',

  // Preferences
  THEME_PREFERENCES: 'mindbridge_theme_preferences',
  NOTIFICATION_PREFERENCES: 'mindbridge_notification_preferences',
  CHAT_PREFERENCES: 'mindbridge_chat_preferences',
  ACCESSIBILITY_SETTINGS: 'mindbridge_accessibility_settings',

  // Application State
  LAST_ACTIVE: 'mindbridge_last_active',
  ONBOARDING_COMPLETE: 'mindbridge_onboarding_complete',
  TOUR_COMPLETED: 'mindbridge_tour_completed',

  // Cache
  MOOD_ENTRIES_CACHE: 'mindbridge_mood_entries_cache',
  CHAT_ROOMS_CACHE: 'mindbridge_chat_rooms_cache',
  USER_STATS_CACHE: 'mindbridge_user_stats_cache',

  // Temporary
  FORM_DRAFTS: 'mindbridge_form_drafts',
  SEARCH_HISTORY: 'mindbridge_search_history',
  RECENT_CHATS: 'mindbridge_recent_chats',
};

// Feature Flags
export const FEATURE_FLAGS = {
  MOOD_TRACKING: true,
  PEER_CHAT: true,
  CRISIS_DETECTION: true,
  PUSH_NOTIFICATIONS: true,
  ANALYTICS: true,
  DARK_MODE: true,
  ACCESSIBILITY_FEATURES: true,
  FILE_UPLOADS: true,
  VIDEO_CHAT: false, // Future feature
  VOICE_MESSAGES: false, // Future feature
  GROUP_THERAPY: false, // Future feature
};

// Environment Constants
export const ENV_CONSTANTS = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_DEVELOPMENT: process.env.NODE_ENV === 'development',
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  IS_TEST: process.env.NODE_ENV === 'test',
  
  DEBUG_MODE: process.env.REACT_APP_DEBUG === 'true',
  SENTRY_DSN: process.env.REACT_APP_SENTRY_DSN,
  ANALYTICS_ID: process.env.REACT_APP_ANALYTICS_ID,
};

// Social Media Links
export const SOCIAL_LINKS = {
  TWITTER: 'https://twitter.com/mindbridge',
  FACEBOOK: 'https://facebook.com/mindbridge',
  INSTAGRAM: 'https://instagram.com/mindbridge',
  LINKEDIN: 'https://linkedin.com/company/mindbridge',
  YOUTUBE: 'https://youtube.com/c/mindbridge',
};

// Help Resources
export const HELP_RESOURCES = {
  FAQ_URL: '/help/faq',
  CONTACT_URL: '/help/contact',
  DOCUMENTATION_URL: '/help/docs',
  COMMUNITY_GUIDELINES: '/help/guidelines',
  PRIVACY_POLICY: '/privacy',
  TERMS_OF_SERVICE: '/terms',
  CRISIS_RESOURCES: '/crisis/resources',
  SUPPORT_EMAIL: 'support@mindbridge.app',
  FEEDBACK_URL: '/feedback',
};

// Export all constants as a single object for easier importing
export default {
  APP_INFO,
  API_CONFIG,
  AUTH_CONSTANTS,
  USER_STATUS,
  USER_FLAGS,
  MOOD_CONSTANTS,
  CHAT_CONSTANTS,
  CRISIS_CONSTANTS,
  NOTIFICATION_CONSTANTS,
  THEME_CONSTANTS,
  FILE_CONSTANTS,
  ANALYTICS_CONSTANTS,
  VALIDATION_CONSTANTS,
  ERROR_CONSTANTS,
  SUCCESS_MESSAGES,
  LOADING_STATES,
  STORAGE_KEYS,
  FEATURE_FLAGS,
  ENV_CONSTANTS,
  SOCIAL_LINKS,
  HELP_RESOURCES,
};
