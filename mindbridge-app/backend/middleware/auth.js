const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');
const { MESSAGES, ROLES, PERMISSIONS } = require('../config/constants');

// Basic authentication middleware
const auth = async (req, res, next) => {
  try {
    let token = req.header('Authorization');

    if (!token) {
      return res.status(401).json({
        success: false,
        message: MESSAGES.ERROR.UNAUTHORIZED,
        code: 'NO_TOKEN'
      });
    }

    // Remove 'Bearer ' prefix if present
    if (token.startsWith('Bearer ')) {
      token = token.slice(7);
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from database
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: MESSAGES.ERROR.USER_NOT_FOUND,
          code: 'USER_NOT_FOUND'
        });
      }

      // Check if user is suspended
      if (user.flags.isSuspended) {
        return res.status(403).json({
          success: false,
          message: 'Account is suspended. Please contact support.',
          code: 'ACCOUNT_SUSPENDED'
        });
      }

      // Attach user to request
      req.user = user;
      next();

    } catch (tokenError) {
      if (tokenError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token has expired',
          code: 'TOKEN_EXPIRED'
        });
      } else if (tokenError.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Invalid token',
          code: 'INVALID_TOKEN'
        });
      } else {
        throw tokenError;
      }
    }

  } catch (error) {
    logger.error('Authentication middleware error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR,
      code: 'AUTH_ERROR'
    });
  }
};

// Role-based authorization middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: MESSAGES.ERROR.UNAUTHORIZED,
        code: 'NOT_AUTHENTICATED'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.',
        code: 'INSUFFICIENT_PERMISSIONS',
        required: roles,
        current: req.user.role
      });
    }

    next();
  };
};

// Permission-based authorization middleware
const requirePermission = (permission) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: MESSAGES.ERROR.UNAUTHORIZED,
          code: 'NOT_AUTHENTICATED'
        });
      }

      // Define role permissions
      const rolePermissions = {
        [ROLES.USER]: [PERMISSIONS.READ_CHATS],
        [ROLES.MODERATOR]: [
          PERMISSIONS.READ_CHATS,
          PERMISSIONS.MODERATE_CHATS,
          PERMISSIONS.ACCESS_ANALYTICS
        ],
        [ROLES.ADMIN]: [
          PERMISSIONS.READ_CHATS,
          PERMISSIONS.MODERATE_CHATS,
          PERMISSIONS.BAN_USERS,
          PERMISSIONS.ACCESS_ANALYTICS,
          PERMISSIONS.MANAGE_USERS
        ],
        [ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS)
      };

      const userPermissions = rolePermissions[req.user.role] || [];

      if (!userPermissions.includes(permission)) {
        return res.status(403).json({
          success: false,
          message: `Permission '${permission}' required`,
          code: 'MISSING_PERMISSION'
        });
      }

      next();

    } catch (error) {
      logger.error('Permission middleware error:', error);
      res.status(500).json({
        success: false,
        message: MESSAGES.ERROR.SERVER_ERROR,
        code: 'PERMISSION_ERROR'
      });
    }
  };
};

// Optional authentication (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    let token = req.header('Authorization');

    if (!token) {
      req.user = null;
      return next();
    }

    if (token.startsWith('Bearer ')) {
      token = token.slice(7);
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');
      
      req.user = user && !user.flags.isSuspended ? user : null;
    } catch (tokenError) {
      req.user = null;
    }

    next();

  } catch (error) {
    logger.error('Optional auth middleware error:', error);
    req.user = null;
    next();
  }
};

// Middleware to check if user can access specific chat
const canAccessChat = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const userId = req.user._id;

    const Chat = require('../models/Chat');
    
    const chat = await Chat.findOne({ roomId });
    
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: MESSAGES.ERROR.CHAT_NOT_FOUND,
        code: 'CHAT_NOT_FOUND'
      });
    }

    // Check if user is participant or has moderation rights
    const isParticipant = chat.participants.some(
      p => p.userId.toString() === userId.toString()
    );

    const isModerator = req.user.role === ROLES.MODERATOR || 
                        req.user.role === ROLES.ADMIN;

    if (!isParticipant && !isModerator) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this chat room',
        code: 'CHAT_ACCESS_DENIED'
      });
    }

    req.chat = chat;
    next();

  } catch (error) {
    logger.error('Chat access middleware error:', error);
    res.status(500).json({
      success: false,
      message: MESSAGES.ERROR.SERVER_ERROR,
      code: 'CHAT_ACCESS_ERROR'
    });
  }
};

// Middleware to verify user's trust score meets minimum requirement
const requireTrustScore = (minScore) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: MESSAGES.ERROR.UNAUTHORIZED,
        code: 'NOT_AUTHENTICATED'
      });
    }

    if (req.user.trustScore < minScore) {
      return res.status(403).json({
        success: false,
        message: `Minimum trust score of ${minScore} required. Current: ${req.user.trustScore}`,
        code: 'INSUFFICIENT_TRUST_SCORE',
        required: minScore,
        current: req.user.trustScore
      });
    }

    next();
  };
};

module.exports = {
  auth,
  authorize,
  requirePermission,
  optionalAuth,
  canAccessChat,
  requireTrustScore
};
