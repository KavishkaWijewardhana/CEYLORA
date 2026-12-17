import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import ActivityLog from '../models/ActivityLog.js';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET must be defined in production.');
    }
    return 'ceylon-escape-dev-fallback-secret-change-me';
  }
  return secret;
};

export const signAccessToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });

export const verifyAccessToken = (token) => jwt.verify(token, getJwtSecret());

export const getCookieOptions = () => {
  const days = Number.parseInt(process.env.JWT_COOKIE_EXPIRE_DAYS || '7', 10);
  const isProd = process.env.NODE_ENV === 'production';

  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: days * 24 * 60 * 60 * 1000,
    path: '/',
  };
};

export const sanitizeUser = (userDoc) => {
  if (!userDoc) return null;
  const user = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };
  delete user.password;
  delete user.resetPasswordToken;
  delete user.resetPasswordExpire;
  delete user.emailVerificationCode;
  delete user.emailVerificationExpire;
  return user;
};

export const generateEmailVerificationCode = () => {
  const code = String(crypto.randomInt(100000, 1000000));
  const hashedCode = crypto.createHash('sha256').update(code).digest('hex');
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
  return { code, hashedCode, expiresAt };
};

export const generateResetToken = () => {
  const rawToken = crypto.randomBytes(24).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
  return { rawToken, hashedToken, expiresAt };
};

export const hashToken = (rawToken) =>
  crypto.createHash('sha256').update(rawToken).digest('hex');

export const logActivity = async ({ actor, action, entityType = 'User', entityId = null, metadata = {}, req }) => {
  try {
    await ActivityLog.create({
      actor: actor || null,
      action,
      entityType,
      entityId,
      metadata,
      ipAddress: req?.ip || '',
    });
  } catch (err) {
    // Non-blocking audit log write
    console.error('ActivityLog error:', err.message);
  }
};
