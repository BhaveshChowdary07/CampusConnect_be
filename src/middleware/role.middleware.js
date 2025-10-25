import { errorResponse } from '../utils/response.util.js';

// Authorize based on role
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Unauthorized', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return errorResponse(
        res, 
        `Access denied. Required role: ${allowedRoles.join(' or ')}`, 
        403
      );
    }

    next();
  };
};
