import { body } from 'express-validator';
import { DESTINATION_CATEGORIES, SRI_LANKA_PROVINCES } from '../models/Destination.js';

export const destinationUpsertValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Destination name is required')
    .isLength({ min: 2, max: 100 }),
  body('province')
    .isIn(SRI_LANKA_PROVINCES)
    .withMessage('Please select a valid Sri Lankan province'),
  body('district').trim().notEmpty().withMessage('District is required'),
  body('category')
    .isIn(DESTINATION_CATEGORIES)
    .withMessage('Please select a valid destination category'),
  body('shortSummary')
    .trim()
    .notEmpty()
    .withMessage('Short summary is required')
    .isLength({ max: 280 }),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('mainImage.url').trim().notEmpty().withMessage('Main image URL is required'),
  body('coordinates.lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
  body('coordinates.lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
  body('bestTimeToVisit').trim().notEmpty().withMessage('Best time to visit is required'),
];
