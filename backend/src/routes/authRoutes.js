import { Router } from 'express';
import {
  forgotPassword,
  getMe,
  login,
  logout,
  register,
  resendVerification,
  resetPassword,
  updateMe,
  verifyEmail,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authRateLimiter, passwordResetLimiter } from '../middleware/rateLimitMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';
import {
  forgotPasswordValidator,
  loginValidator,
  registerValidator,
  resendVerificationValidator,
  resetPasswordValidator,
  updateProfileValidator,
  verifyEmailValidator,
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', authRateLimiter, registerValidator, validateRequest, register);
router.post('/verify-email', authRateLimiter, verifyEmailValidator, validateRequest, verifyEmail);
router.post(
  '/resend-verification',
  passwordResetLimiter,
  resendVerificationValidator,
  validateRequest,
  resendVerification
);
router.post('/login', authRateLimiter, loginValidator, validateRequest, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/me', protect, updateProfileValidator, validateRequest, updateMe);
router.post(
  '/forgot-password',
  passwordResetLimiter,
  forgotPasswordValidator,
  validateRequest,
  forgotPassword
);
router.post(
  '/reset-password',
  passwordResetLimiter,
  resetPasswordValidator,
  validateRequest,
  resetPassword
);

export default router;
