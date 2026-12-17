import { body } from 'express-validator';
import { COUNTRIES, validateAndFormatCountryPhone } from '../utils/countries.js';

const COUNTRY_NAMES = COUNTRIES.map((c) => c.name);

export const registerValidator = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters')
    .matches(/^[A-Za-z\s.'-]+$/)
    .withMessage('Full name can only contain letters, spaces, periods, hyphens, and apostrophes'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('country')
    .trim()
    .notEmpty()
    .withMessage('Country is required')
    .isIn(COUNTRY_NAMES)
    .withMessage('Please select a valid country from the list'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^\d+$/)
    .withMessage('Phone number must contain numbers only (0-9)')
    .custom((value, { req }) => {
      const check = validateAndFormatCountryPhone(req.body.country, value);
      if (!check.valid) {
        throw new Error(check.message);
      }
      return true;
    }),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/)
    .withMessage(
      'Password must include uppercase, lowercase, a number, and a special character'
    ),
  body('role')
    .optional()
    .isIn(['tourist', 'hotel', 'guide'])
    .withMessage('Invalid role selected. Allowed roles: tourist, hotel, guide'),
];

export const verifyEmailValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('code')
    .trim()
    .notEmpty()
    .withMessage('Verification code is required')
    .matches(/^\d{6}$/)
    .withMessage('Verification code must be exactly 6 digits'),
];

export const resendVerificationValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
];

export const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

export const updateProfileValidator = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters')
    .matches(/^[A-Za-z\s.'-]+$/)
    .withMessage('Full name can only contain letters, spaces, periods, hyphens, and apostrophes'),
  body('country')
    .optional()
    .trim()
    .isIn(COUNTRY_NAMES)
    .withMessage('Please select a valid country from the list'),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^\d+$/)
    .withMessage('Phone number must contain numbers only (0-9)')
    .custom((value, { req }) => {
      const check = validateAndFormatCountryPhone(req.body.country || req.user?.country, value);
      if (!check.valid) {
        throw new Error(check.message);
      }
      return true;
    }),
  body('bio').optional().trim().isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters'),
];

export const forgotPasswordValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
];

export const resetPasswordValidator = [
  body('token').trim().notEmpty().withMessage('Reset token is required'),
  body('password')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/)
    .withMessage(
      'Password must include uppercase, lowercase, a number, and a special character'
    ),
];
