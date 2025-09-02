const express = require('express');
const {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
  refreshToken,
  changePassword
} = require('../controllers/authController');
const {
  validateRegister,
  validateLogin,
  validateChangePassword
} = require('../middleware/validation');
const {
  loginLimiter,
  registerLimiter
} = require('../middleware/rateLimiter');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', registerLimiter, validateRegister, registerUser);

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', loginLimiter, validateLogin, loginUser);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, getCurrentUser);

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', auth, logoutUser);

// @route   POST /api/auth/refresh
// @desc    Refresh access token
// @access  Public
router.post('/refresh', refreshToken);

// @route   PUT /api/auth/password
// @desc    Change password
// @access  Private
router.put('/password', auth, validateChangePassword, changePassword);

module.exports = router;
