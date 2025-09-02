const rateLimit = require('express-rate-limit');
const logger = require('../utils/logger');
const { RATE_LIMITS, MESSAGES } = require('../config/constants');

// Create rate limiter with custom store (could use Redis in production)
const createRateLimiter = (options) => {
  return rateLimit({
    windowMs: options.windowMs,
    max: options.max,
    message: {
      success: false,
      message: options.message || MESSAGES.ERROR.RATE_LIMIT,
      code: 'RATE_LIMIT_EXCEEDED',
      retryAfter: Math.ceil(options.windowMs / 1000)
    },
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => {
      // Skip rate limiting for admins in development
      return process.env.NODE_ENV === 'development' && 
             req.user && req.user.role === 'admin';
    },
    onLimitReached: (req, res, options) => {
      logger.warn(`Rate limit exceeded for IP: ${req.ip}, User: ${req.user?.id || 'anonymous'}`);
    },
    keyGenerator: (req) => {
      // Use user ID if authenticated, otherwise IP
      return req.user ? `user_${req.user._id}` : `ip_${req.ip}`;
    }
  });
};

// Authentication rate limiters
const loginLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.LOGIN.WINDOW_MS,
  max: RATE_LIMITS.LOGIN.MAX_ATTEMPTS,
  message: 'Too many login attempts. Please try again later.'
});

const registerLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.REGISTER.WINDOW_MS,
  max: RATE_LIMITS.REGISTER.MAX_ATTEMPTS,
  message: 'Too many registration attempts. Please try again later.'
});

// Chat rate limiters
const chatMessageLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.CHAT_MESSAGE.WINDOW_MS,
  max: RATE_LIMITS.CHAT_MESSAGE.MAX_MESSAGES,
  message: 'Too many messages sent. Please slow down.'
});

// Mood entry rate limiter
const moodEntryLimiter = createRateLimiter({
  windowMs: RATE_LIMITS.MOOD_ENTRY.WINDOW_MS,
  max: RATE_LIMITS.MOOD_ENTRY.MAX_ENTRIES,
  message: 'Too many mood entries. Please try again later.'
});

// General API rate limiter
const generalLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 1000 requests per window
  message: 'Too many requests from this client.'
});

// Strict rate limiter for sensitive operations
const strictLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 requests per hour
  message: 'Too many requests for this sensitive operation.'
});

// Crisis report rate limiter (more lenient for emergency situations)
const crisisReportLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // 5 crisis reports per minute
  message: 'Please wait before reporting another crisis.'
});

// Dynamic rate limiter based on user trust score
const dynamicRateLimiter = (baseOptions) => {
  return (req, res, next) => {
    if (!req.user) {
      return generalLimiter(req, res, next);
    }

    // Adjust rate limits based on trust score
    let multiplier = 1;
    if (req.user.trustScore >= 80) {
      multiplier = 2; // Double the limit for high trust users
    } else if (req.user.trustScore >= 60) {
      multiplier = 1.5; // 50% more for trusted users
    } else if (req.user.trustScore < 30) {
      multiplier = 0.5; // Half the limit for low trust users
    }

    const adjustedLimiter = createRateLimiter({
      ...baseOptions,
      max: Math.floor(baseOptions.max * multiplier)
    });

    return adjustedLimiter(req, res, next);
  };
};

// Progressive rate limiter that increases restrictions based on violations
const progressiveRateLimiter = (req, res, next) => {
  const violations = req.rateLimit?.violations || 0;
  
  let maxRequests = 100;
  let windowMs = 15 * 60 * 1000; // 15 minutes

  // Increase restrictions based on violations
  if (violations > 5) {
    maxRequests = 20;
    windowMs = 60 * 60 * 1000; // 1 hour
  } else if (violations > 2) {
    maxRequests = 50;
    windowMs = 30 * 60 * 1000; // 30 minutes
  }

  const limiter = createRateLimiter({
    windowMs,
    max: maxRequests,
    message: `Request limit adjusted due to previous violations. Limit: ${maxRequests} per ${windowMs/60000} minutes.`
  });

  return limiter(req, res, next);
};

// Rate limiter for file uploads
const uploadLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 uploads per hour
  message: 'Too many file uploads. Please try again later.'
});

// Admin operations rate limiter
const adminLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 50, // 50 admin operations per minute
  message: 'Too many admin operations. Please slow down.'
});

// Skip rate limiting for certain routes/users
const skipRateLimit = (req, res, next) => {
  // Skip for health checks
  if (req.path === '/health' || req.path === '/api/health') {
    return next();
  }

  // Skip for high-priority crisis endpoints
  if (req.path.includes('/crisis') && req.method === 'POST') {
    return next();
  }

  // Continue with normal rate limiting
  next();
};

module.exports = {
  loginLimiter,
  registerLimiter,
  chatMessageLimiter,
  moodEntryLimiter,
  generalLimiter,
  strictLimiter,
  crisisReportLimiter,
  dynamicRateLimiter,
  progressiveRateLimiter,
  uploadLimiter,
  adminLimiter,
  skipRateLimit,
  createRateLimiter
};
