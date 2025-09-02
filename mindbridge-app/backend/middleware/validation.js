const { body, param, query, validationResult } = require('express-validator');
const { USER, CHAT, MOOD, TOPICS } = require('../config/constants');

// Helper function to handle validation results
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value,
        location: error.location
      }))
    });
  }
  next();
};

// Authentication validations
const validateRegister = [
  body('username')
    .trim()
    .isLength({ min: USER.MIN_USERNAME_LENGTH, max: USER.MAX_USERNAME_LENGTH })
    .withMessage(`Username must be between ${USER.MIN_USERNAME_LENGTH} and ${USER.MAX_USERNAME_LENGTH} characters`)
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Username can only contain letters, numbers, underscores, and hyphens')
    .toLowerCase(),

  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail()
    .isLength({ max: 255 })
    .withMessage('Email is too long'),

  body('password')
    .isLength({ min: USER.MIN_PASSWORD_LENGTH })
    .withMessage(`Password must be at least ${USER.MIN_PASSWORD_LENGTH} characters long`)
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),

  body('preferences.topics')
    .optional()
    .isArray()
    .withMessage('Topics must be an array')
    .custom((topics) => {
      if (topics && topics.some(topic => !Object.values(TOPICS).includes(topic))) {
        throw new Error('Invalid topic provided');
      }
      return true;
    }),

  handleValidationErrors
];

const validateLogin = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty()
    .withMessage('Password is required'),

  handleValidationErrors
];

const validateChangePassword = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),

  body('newPassword')
    .isLength({ min: USER.MIN_PASSWORD_LENGTH })
    .withMessage(`New password must be at least ${USER.MIN_PASSWORD_LENGTH} characters long`)
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must contain at least one lowercase letter, one uppercase letter, and one number'),

  handleValidationErrors
];

// Chat validations
const validateJoinChat = [
  body('topic')
    .optional()
    .isIn(Object.values(TOPICS))
    .withMessage('Invalid topic'),

  body('type')
    .optional()
    .isIn(['peer_to_peer', 'group_support', 'crisis_intervention', 'moderated'])
    .withMessage('Invalid chat type'),

  handleValidationErrors
];

const validateSendMessage = [
  param('roomId')
    .notEmpty()
    .withMessage('Room ID is required')
    .isString()
    .withMessage('Room ID must be a string'),

  body('content')
    .trim()
    .notEmpty()
    .withMessage('Message content is required')
    .isLength({ max: CHAT.MAX_MESSAGE_LENGTH })
    .withMessage(`Message cannot exceed ${CHAT.MAX_MESSAGE_LENGTH} characters`)
    .custom((content) => {
      // Basic content filtering
      const blockedWords = ['spam', 'advertisement'];
      const lowerContent = content.toLowerCase();
      if (blockedWords.some(word => lowerContent.includes(word))) {
        throw new Error('Message contains inappropriate content');
      }
      return true;
    }),

  body('type')
    .optional()
    .isIn(Object.values(CHAT.MESSAGE_TYPES))
    .withMessage('Invalid message type'),

  handleValidationErrors
];

const validateChatQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),

  handleValidationErrors
];

// Mood validations
const validateMoodEntry = [
  body('moodScore')
    .isInt({ min: MOOD.SCALE.MIN, max: MOOD.SCALE.MAX })
    .withMessage(`Mood score must be between ${MOOD.SCALE.MIN} and ${MOOD.SCALE.MAX}`)
    .toInt(),

  body('emotions')
    .optional()
    .isArray()
    .withMessage('Emotions must be an array')
    .custom((emotions) => {
      if (emotions && emotions.length > 10) {
        throw new Error('Too many emotions selected (max 10)');
      }
      if (emotions && emotions.some(emotion => !MOOD.EMOTIONS.includes(emotion))) {
        throw new Error('Invalid emotion provided');
      }
      return true;
    }),

  body('triggers')
    .optional()
    .isArray()
    .withMessage('Triggers must be an array')
    .custom((triggers) => {
      if (triggers && triggers.length > 10) {
        throw new Error('Too many triggers selected (max 10)');
      }
      return true;
    }),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),

  handleValidationErrors
];

const validateMoodQuery = [
  query('period')
    .optional()
    .isIn(['week', 'month', 'quarter', 'year'])
    .withMessage('Invalid period'),

  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date')
    .toDate(),

  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date')
    .toDate()
    .custom((endDate, { req }) => {
      if (req.body.startDate && endDate <= req.body.startDate) {
        throw new Error('End date must be after start date');
      }
      return true;
    }),

  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),

  handleValidationErrors
];

// User profile validations
const validateUpdateProfile = [
  body('username')
    .optional()
    .trim()
    .isLength({ min: USER.MIN_USERNAME_LENGTH, max: USER.MAX_USERNAME_LENGTH })
    .withMessage(`Username must be between ${USER.MIN_USERNAME_LENGTH} and ${USER.MAX_USERNAME_LENGTH} characters`)
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Username can only contain letters, numbers, underscores, and hyphens'),

  body('avatar')
    .optional()
    .isURL()
    .withMessage('Avatar must be a valid URL'),

  body('preferences.topics')
    .optional()
    .isArray()
    .withMessage('Topics must be an array')
    .custom((topics) => {
      if (topics && topics.some(topic => !Object.values(TOPICS).includes(topic))) {
        throw new Error('Invalid topic provided');
      }
      return true;
    }),

  body('preferences.availabilityHours.start')
    .optional()
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Start time must be in HH:MM format'),

  body('preferences.availabilityHours.end')
    .optional()
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('End time must be in HH:MM format'),

  body('preferences.matchingCriteria.ageRange.min')
    .optional()
    .isInt({ min: 13, max: 100 })
    .withMessage('Minimum age must be between 13 and 100')
    .toInt(),

  body('preferences.matchingCriteria.ageRange.max')
    .optional()
    .isInt({ min: 13, max: 100 })
    .withMessage('Maximum age must be between 13 and 100')
    .toInt(),

  body('preferences.matchingCriteria.genderPreference')
    .optional()
    .isIn(['any', 'male', 'female', 'non-binary'])
    .withMessage('Invalid gender preference'),

  handleValidationErrors
];

// Admin validations
const validateUserAction = [
  param('userId')
    .isMongoId()
    .withMessage('Invalid user ID'),

  body('action')
    .isIn(['suspend', 'unsuspend', 'verify', 'unverify', 'ban', 'unban'])
    .withMessage('Invalid action'),

  body('reason')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Reason cannot exceed 500 characters'),

  handleValidationErrors
];

// Analytics validations
const validateAnalyticsQuery = [
  query('period')
    .optional()
    .isIn(['week', 'month', 'quarter', 'year'])
    .withMessage('Invalid period'),

  query('startDate')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date')
    .toDate(),

  query('endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date')
    .toDate(),

  handleValidationErrors
];

// File upload validations
const validateFileUpload = [
  body('fileType')
    .optional()
    .isIn(['image', 'document'])
    .withMessage('Invalid file type'),

  handleValidationErrors
];

// Crisis report validations
const validateCrisisReport = [
  body('type')
    .isIn(['self_harm', 'suicide_ideation', 'severe_distress', 'other'])
    .withMessage('Invalid crisis type'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),

  body('severity')
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid severity level'),

  body('chatId')
    .optional()
    .isMongoId()
    .withMessage('Invalid chat ID'),

  handleValidationErrors
];

// ID parameter validation
const validateObjectId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format'),

  handleValidationErrors
];

module.exports = {
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateJoinChat,
  validateSendMessage,
  validateChatQuery,
  validateMoodEntry,
  validateMoodQuery,
  validateUpdateProfile,
  validateUserAction,
  validateAnalyticsQuery,
  validateFileUpload,
  validateCrisisReport,
  validateObjectId,
  handleValidationErrors
};
