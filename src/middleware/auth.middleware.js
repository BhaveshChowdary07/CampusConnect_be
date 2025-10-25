import { verifyAccessToken } from '../utils/jwt.util.js';
import { errorResponse } from '../utils/response.util.js';

// Authenticate using Access Token
export const authenticate = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'No token provided', 401);
    }

    const token = authHeader.split(' ')[1];

    // Verify access token
    const decoded = verifyAccessToken(token);
    
    // Attach user info to request
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      profileId: decoded.profileId
    };

    next();
  } catch (error) {
    if (error.message === 'Access token expired') {
      return errorResponse(res, 'Access token expired. Please refresh your token.', 401, {
        code: 'TOKEN_EXPIRED'
      });
    }
    return errorResponse(res, 'Invalid or expired token', 401);
  }
};
