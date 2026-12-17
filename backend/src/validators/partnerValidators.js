import { body } from 'express-validator';

export const hotelUpsertValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Hotel name is required')
    .isLength({ min: 3, max: 140 })
    .withMessage('Hotel name must be between 3 and 140 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Hotel description is required')
    .isLength({ min: 20 })
    .withMessage('Description must be at least 20 characters'),
  body('address').trim().notEmpty().withMessage('Hotel address is required'),
  body('destination').isMongoId().withMessage('Please select a valid Sri Lankan destination'),
  body('starCategory')
    .isInt({ min: 1, max: 5 })
    .withMessage('Star category must be between 1 and 5'),
  body('facilities').optional().isArray().withMessage('Facilities must be a list'),
  body('images').optional().isArray().withMessage('Images must be an array'),
];

export const roomUpsertValidator = [
  body('roomType').trim().notEmpty().withMessage('Room type name is required'),
  body('pricePerNight')
    .isFloat({ min: 1 })
    .withMessage('Price per night must be greater than 0'),
  body('maxGuests')
    .isInt({ min: 1, max: 20 })
    .withMessage('Maximum guests must be between 1 and 20'),
  body('totalRooms')
    .isInt({ min: 1, max: 500 })
    .withMessage('Total rooms must be at least 1'),
];

export const guideProfileValidator = [
  body('fullName')
    .trim()
    .notEmpty()
    .withMessage('Professional name is required')
    .isLength({ min: 2, max: 100 }),
  body('bio')
    .trim()
    .notEmpty()
    .withMessage('Biography is required')
    .isLength({ min: 20 })
    .withMessage('Biography must be at least 20 characters'),
  body('experienceYears')
    .isInt({ min: 0, max: 60 })
    .withMessage('Experience years must be between 0 and 60'),
  body('languages')
    .isArray({ min: 1 })
    .withMessage('Select at least one spoken language'),
  body('areasCovered')
    .isArray({ min: 1 })
    .withMessage('Select at least one Sri Lankan destination covered'),
  body('pricing.dailyRate')
    .isFloat({ min: 1 })
    .withMessage('Daily rate must be greater than 0'),
  body('pricing.hourlyRate')
    .isFloat({ min: 1 })
    .withMessage('Hourly rate must be greater than 0'),
];

export const approvalDecisionValidator = [
  body('status')
    .isIn(['approved', 'rejected'])
    .withMessage('Approval status must be approved or rejected'),
  body('rejectionReason')
    .if(body('status').equals('rejected'))
    .trim()
    .notEmpty()
    .withMessage('Please provide a rejection reason when rejecting a submission'),
];
