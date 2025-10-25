import express from 'express';
import { login, refreshToken, getProfile, logout } from '../controllers/auth.controller.js';
import { validateLogin, validateRefreshToken } from '../validators/auth.validator.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

// @route   POST /api/auth/login
// @desc    User login - Returns access + refresh token
// @access  Public
router.post('/login', validateLogin, login);

// @route   POST /api/auth/refresh
// @desc    Refresh access token using refresh token
// @access  Public
router.post('/refresh', validateRefreshToken, refreshToken);

// @route   GET /api/auth/profile
// @desc    Get current user profile
// @access  Private (requires access token)
router.get('/profile', authenticate, getProfile);

// @route   POST /api/auth/logout
// @desc    Logout (client clears localStorage)
// @access  Private
router.post('/logout', authenticate, logout);

export default router;
