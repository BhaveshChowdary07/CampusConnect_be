import { findUserByEmail } from '../models/user.model.js';
import { comparePassword } from '../utils/password.util.js';
import { generateTokenPair, verifyRefreshToken, generateAccessToken } from '../utils/jwt.util.js';
import { successResponse, errorResponse } from '../utils/response.util.js';

// Login - Generate Access + Refresh Token
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await findUserByEmail(email);

    if (!user) {
      return errorResponse(res, 'Invalid credentials', 401);
    }

    // Check if user is active
    if (!user.is_active) {
      return errorResponse(res, 'Account is deactivated. Contact admin.', 403);
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.password_hash);

    if (!isPasswordValid) {
      return errorResponse(res, 'Invalid credentials', 401);
    }

    // Generate JWT token pair
    const tokenPayload = {
      userId: user.user_id,
      email: user.email,
      role: user.role,
      profileId: user.profile_id
    };

    const { accessToken, refreshToken } = generateTokenPair(tokenPayload);

    // Remove password from response
    const { password_hash, ...userWithoutPassword } = user;

    return successResponse(res, {
      accessToken,
      refreshToken,
      user: userWithoutPassword
    }, 'Login successful', 200);

  } catch (error) {
    next(error);
  }
};

// Refresh Access Token using Refresh Token
export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return errorResponse(res, 'Refresh token is required', 400);
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Generate new access token
    const newAccessToken = generateAccessToken({
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      profileId: decoded.profileId
    });

    return successResponse(res, {
      accessToken: newAccessToken
    }, 'Access token refreshed successfully', 200);

  } catch (error) {
    if (error.message.includes('Refresh token expired')) {
      return errorResponse(res, 'Refresh token expired. Please login again.', 401);
    }
    return errorResponse(res, 'Invalid refresh token', 401);
  }
};

// Get current user profile
export const getProfile = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    
    const user = await findUserByEmail(req.user.email);
    
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    const { password_hash, ...userWithoutPassword } = user;

    return successResponse(res, userWithoutPassword, 'Profile fetched successfully');
  } catch (error) {
    next(error);
  }
};

// Logout (client-side only - remove tokens from localStorage)
export const logout = async (req, res, next) => {
  try {
    // Since tokens are stored in localStorage (client-side),
    // server just sends success response
    // Client will clear localStorage
    
    return successResponse(res, null, 'Logged out successfully', 200);
  } catch (error) {
    next(error);
  }
};
