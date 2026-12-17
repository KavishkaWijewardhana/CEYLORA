import ApiError from '../utils/ApiError.js';

/**
 * Enforces server-side role-based access control (RBAC) for protected endpoints.
 */
export const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new ApiError(
        403,
        `Access denied. This action requires one of the following roles: ${allowedRoles.join(', ')}`
      )
    );
  }

  return next();
};
