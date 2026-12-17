import { body } from 'express-validator';

export const createHotelBookingValidator = [
  body('hotelId').isMongoId().withMessage('Valid hotel ID is required'),
  body('roomId').isMongoId().withMessage('Valid room ID is required'),
  body('checkInDate').isISO8601().withMessage('Valid check-in date is required'),
  body('checkOutDate').isISO8601().withMessage('Valid check-out date is required'),
  body('guests').isInt({ min: 1, max: 30 }).withMessage('Guests must be at least 1'),
  body('roomsBooked').isInt({ min: 1, max: 20 }).withMessage('At least 1 room must be booked'),
  body('specialRequests').optional().trim().isLength({ max: 600 }),
];

export const hotelBookingStatusValidator = [
  body('status')
    .isIn(['confirmed', 'rejected', 'completed'])
    .withMessage('Status must be confirmed, rejected, or completed'),
];

export const createGuideBookingValidator = [
  body('guideId').isMongoId().withMessage('Valid tour guide ID is required'),
  body('destinationId').isMongoId().withMessage('Valid Sri Lankan destination is required'),
  body('tourDate').isISO8601().withMessage('Valid tour date is required'),
  body('durationType')
    .isIn(['hourly', 'daily', 'multi_day'])
    .withMessage('Duration type must be hourly, daily, or multi_day'),
  body('durationValue').isInt({ min: 1, max: 30 }).withMessage('Duration value must be between 1 and 30'),
  body('numberOfTourists').isInt({ min: 1, max: 30 }).withMessage('Number of tourists must be at least 1'),
  body('tourPackage').trim().notEmpty().withMessage('Please select or enter a tour package'),
  body('specialRequirements').optional().trim().isLength({ max: 600 }),
];

export const guideBookingStatusValidator = [
  body('status')
    .isIn(['accepted', 'rejected', 'cancelled', 'completed'])
    .withMessage('Invalid guide booking status'),
];

export const createReviewValidator = [
  body('targetType')
    .isIn(['Destination', 'Hotel', 'TourGuide'])
    .withMessage('Target type must be Destination, Hotel, or TourGuide'),
  body('targetId').isMongoId().withMessage('Valid target ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment')
    .trim()
    .notEmpty()
    .withMessage('Review feedback is required')
    .isLength({ min: 5, max: 1200 })
    .withMessage('Review must be between 5 and 1200 characters'),
  body('photos').optional().isArray(),
];

export const updateReviewValidator = [
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ min: 5, max: 1200 })
    .withMessage('Review must be between 5 and 1200 characters'),
];

export const favouriteValidator = [
  body('targetType')
    .isIn(['Destination', 'Hotel', 'TourGuide'])
    .withMessage('Target type must be Destination, Hotel, or TourGuide'),
  body('targetId').isMongoId().withMessage('Valid target ID is required'),
];
