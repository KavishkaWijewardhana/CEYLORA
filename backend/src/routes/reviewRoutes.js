import { Router } from 'express';
import {
  createReview,
  deleteReview,
  getReviews,
  updateReview,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { cacheResponse } from '../middleware/cacheMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';
import { createReviewValidator, updateReviewValidator } from '../validators/bookingValidators.js';

const router = Router();

router.get('/', cacheResponse({ ttlSeconds: 30, swrSeconds: 60 }), getReviews);
router.post('/', protect, createReviewValidator, validateRequest, createReview);
router.put('/:id', protect, updateReviewValidator, validateRequest, updateReview);
router.delete('/:id', protect, deleteReview);

export default router;
