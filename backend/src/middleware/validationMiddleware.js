import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

/**
 * Validates express-validator rules and throws a structured 400 ApiError on failure.
 */
const validateRequest = (req, _res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(new ApiError(400, errors[0]?.message || 'Validation failed', errors));
  }
  return next();
};

export default validateRequest;
