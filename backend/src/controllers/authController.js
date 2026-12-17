import User from '../models/User.js';
import Hotel from '../models/Hotel.js';
import TourGuide from '../models/TourGuide.js';
import Destination from '../models/Destination.js';
import HotelBooking from '../models/HotelBooking.js';
import GuideBooking from '../models/GuideBooking.js';
import Favourite from '../models/Favourite.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { validateAndFormatCountryPhone } from '../utils/countries.js';
import {
  generateEmailVerificationCode,
  generateResetToken,
  getCookieOptions,
  hashToken,
  logActivity,
  sanitizeUser,
  signAccessToken,
} from '../services/authService.js';
import { sendVerificationEmail } from '../services/emailService.js';

const PUBLIC_REGISTRATION_ROLES = ['tourist', 'hotel', 'guide'];

/**
 * POST /api/auth/register
 * Registers tourist, hotel, or guide with country-normalized phone and sends a 6-digit
 * verification code to their email before activating the account.
 */
export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, role = 'tourist', phone, country = 'Sri Lanka' } = req.body;

  if (!PUBLIC_REGISTRATION_ROLES.includes(role)) {
    throw new ApiError(403, 'Public registration is restricted to tourist, hotel, and guide roles.');
  }

  const phoneCheck = validateAndFormatCountryPhone(country, phone);
  if (!phoneCheck.valid) {
    throw new ApiError(400, phoneCheck.message);
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });

  if (existing && existing.isEmailVerified) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  const { code, hashedCode, expiresAt } = generateEmailVerificationCode();

  let user;
  if (existing && !existing.isEmailVerified) {
    existing.fullName = fullName;
    existing.password = password;
    existing.role = role;
    existing.phone = phoneCheck.e164;
    existing.country = phoneCheck.country.name;
    existing.accountStatus = 'pending';
    existing.emailVerificationCode = hashedCode;
    existing.emailVerificationExpire = expiresAt;
    user = await existing.save();
  } else {
    user = await User.create({
      fullName,
      email: normalizedEmail,
      password,
      role,
      phone: phoneCheck.e164,
      country: phoneCheck.country.name,
      accountStatus: 'pending',
      isEmailVerified: false,
      emailVerificationCode: hashedCode,
      emailVerificationExpire: expiresAt,
    });
  }

  await sendVerificationEmail({
    to: user.email,
    fullName: user.fullName,
    role: user.role,
    code,
  });

  await logActivity({
    actor: user._id,
    action: 'USER_REGISTERED_PENDING_VERIFICATION',
    entityType: 'User',
    entityId: user._id,
    metadata: { role: user.role, country: user.country },
    req,
  });

  return ApiResponse.success(res, {
    statusCode: 201,
    message: `Verification code sent to ${user.email}. Check your inbox and enter the 6-digit code.`,
    data: {
      requiresVerification: true,
      email: user.email,
      role: user.role,
    },
  });
});

/**
 * POST /api/auth/verify-email
 * Authenticates the 6-digit email verification code, activates the account, and issues a JWT.
 */
export const verifyEmail = asyncHandler(async (req, res) => {
  const { email, code } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const hashed = hashToken(code.trim());

  const user = await User.findOne({
    email: normalizedEmail,
  }).select('+emailVerificationCode +emailVerificationExpire');

  if (!user) {
    throw new ApiError(404, 'No account found with this email address.');
  }

  if (user.isEmailVerified) {
    const token = signAccessToken(user);
    res.cookie('ceylon_token', token, getCookieOptions());
    return ApiResponse.success(res, {
      message: 'Email is already verified. Signed in successfully.',
      data: { user: sanitizeUser(user), token },
    });
  }

  if (
    !user.emailVerificationCode ||
    user.emailVerificationCode !== hashed ||
    !user.emailVerificationExpire ||
    user.emailVerificationExpire <= new Date()
  ) {
    throw new ApiError(400, 'Verification code is invalid or has expired. Please request a new code.');
  }

  user.isEmailVerified = true;
  user.accountStatus = 'active';
  user.emailVerificationCode = undefined;
  user.emailVerificationExpire = undefined;
  await user.save();

  const token = signAccessToken(user);
  res.cookie('ceylon_token', token, getCookieOptions());

  await logActivity({
    actor: user._id,
    action: 'EMAIL_VERIFIED',
    entityType: 'User',
    entityId: user._id,
    metadata: { role: user.role },
    req,
  });

  return ApiResponse.success(res, {
    message: 'Email verified successfully! Your Ceylon Escape account is now active.',
    data: {
      user: sanitizeUser(user),
      token,
    },
  });
});

/**
 * POST /api/auth/resend-verification
 * Generates and emails a fresh 6-digit verification code for an unverified account.
 */
export const resendVerification = asyncHandler(async (req, res) => {
  const normalizedEmail = req.body.email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    throw new ApiError(404, 'No account found with this email address.');
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, 'This email address is already verified.');
  }

  const { code, hashedCode, expiresAt } = generateEmailVerificationCode();
  user.emailVerificationCode = hashedCode;
  user.emailVerificationExpire = expiresAt;
  await user.save({ validateBeforeSave: false });

  await sendVerificationEmail({
    to: user.email,
    fullName: user.fullName,
    role: user.role,
    code,
  });

  return ApiResponse.success(res, {
    message: `A new 6-digit verification code has been sent to ${user.email}.`,
    data: {
      email: user.email,
    },
  });
});

/**
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (user.accountStatus === 'suspended') {
    throw new ApiError(403, 'Your account has been suspended by an administrator.');
  }

  const passwordValid = await user.comparePassword(password);
  if (!passwordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isEmailVerified) {
    return res.status(403).json({
      success: false,
      code: 'EMAIL_NOT_VERIFIED',
      message: 'Please verify your email address with the 6-digit code before signing in.',
      data: { email: user.email },
    });
  }

  const token = signAccessToken(user);
  res.cookie('ceylon_token', token, getCookieOptions());

  await logActivity({
    actor: user._id,
    action: 'USER_LOGIN',
    entityType: 'User',
    entityId: user._id,
    metadata: { role: user.role },
    req,
  });

  return ApiResponse.success(res, {
    message: 'Signed in successfully',
    data: {
      user: sanitizeUser(user),
      token,
    },
  });
});

/**
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie('ceylon_token', { path: '/' });
  return ApiResponse.success(res, {
    message: 'Logged out successfully',
  });
});

/**
 * GET /api/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
  const user = sanitizeUser(req.user);
  let roleSummary = {};

  if (user.role === 'tourist') {
    const [hotelBookingsCount, guideBookingsCount, favouritesCount] = await Promise.all([
      HotelBooking.countDocuments({ tourist: user._id }),
      GuideBooking.countDocuments({ tourist: user._id }),
      Favourite.countDocuments({ user: user._id }),
    ]);
    roleSummary = { hotelBookingsCount, guideBookingsCount, favouritesCount };
  } else if (user.role === 'hotel') {
    const myHotel = await Hotel.findOne({ owner: user._id })
      .select('name slug approvalStatus rejectionReason isActive averageRating reviewCount')
      .lean();
    const bookingsCount = myHotel
      ? await HotelBooking.countDocuments({ hotel: myHotel._id })
      : 0;
    roleSummary = { hotel: myHotel || null, bookingsCount };
  } else if (user.role === 'guide') {
    const myGuide = await TourGuide.findOne({ user: user._id })
      .select('fullName slug approvalStatus rejectionReason isAvailable averageRating reviewCount')
      .lean();
    const bookingsCount = myGuide
      ? await GuideBooking.countDocuments({ guide: myGuide._id })
      : 0;
    roleSummary = { guide: myGuide || null, bookingsCount };
  } else if (user.role === 'admin') {
    const [touristsCount, pendingHotels, pendingGuides, destinationsCount] = await Promise.all([
      User.countDocuments({ role: 'tourist' }),
      Hotel.countDocuments({ approvalStatus: 'pending' }),
      TourGuide.countDocuments({ approvalStatus: 'pending' }),
      Destination.countDocuments(),
    ]);
    roleSummary = {
      touristsCount,
      pendingApprovals: pendingHotels + pendingGuides,
      destinationsCount,
    };
  }

  return ApiResponse.success(res, {
    message: 'Authenticated user retrieved',
    data: {
      user,
      roleSummary,
    },
  });
});

/**
 * PUT /api/auth/me
 */
export const updateMe = asyncHandler(async (req, res) => {
  const { fullName, phone, country, bio } = req.body;

  if (fullName !== undefined) req.user.fullName = fullName;
  if (country !== undefined) req.user.country = country;
  if (phone !== undefined && phone !== '') {
    const check = validateAndFormatCountryPhone(country || req.user.country, phone);
    if (!check.valid) {
      throw new ApiError(400, check.message);
    }
    req.user.phone = check.e164;
    req.user.country = check.country.name;
  }
  if (bio !== undefined) req.user.bio = bio;

  await req.user.save();

  return ApiResponse.success(res, {
    message: 'Profile updated successfully',
    data: {
      user: sanitizeUser(req.user),
    },
  });
});

/**
 * POST /api/auth/forgot-password
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const normalizedEmail = req.body.email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    return ApiResponse.success(res, {
      message: 'If an account matches that email, a password reset instruction has been generated.',
      data: null,
    });
  }

  const { rawToken, hashedToken, expiresAt } = generateResetToken();
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpire = expiresAt;
  await user.save({ validateBeforeSave: false });

  await logActivity({
    actor: user._id,
    action: 'PASSWORD_RESET_REQUESTED',
    entityType: 'User',
    entityId: user._id,
    req,
  });

  return ApiResponse.success(res, {
    message: 'Password reset token generated. It expires in 30 minutes.',
    data:
      process.env.NODE_ENV !== 'production'
        ? { devResetToken: rawToken, expiresAt }
        : null,
  });
});

/**
 * POST /api/auth/reset-password
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashed = hashToken(token);

  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpire: { $gt: new Date() },
  }).select('+password');

  if (!user) {
    throw new ApiError(400, 'Reset token is invalid or has expired.');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  const authToken = signAccessToken(user);
  res.cookie('ceylon_token', authToken, getCookieOptions());

  await logActivity({
    actor: user._id,
    action: 'PASSWORD_RESET_COMPLETED',
    entityType: 'User',
    entityId: user._id,
    req,
  });

  return ApiResponse.success(res, {
    message: 'Password has been reset successfully.',
    data: {
      user: sanitizeUser(user),
      token: authToken,
    },
  });
});
