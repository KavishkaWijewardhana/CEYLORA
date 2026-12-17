import { Router } from 'express';
import {
  createGuideProfile,
  getGuideById,
  getGuides,
  getMyGuideProfile,
  updateGuideProfile,
} from '../controllers/guideController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { cacheResponse } from '../middleware/cacheMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';
import { guideProfileValidator } from '../validators/partnerValidators.js';

const router = Router();

router.get('/', cacheResponse({ ttlSeconds: 30, swrSeconds: 90 }), getGuides);
router.get('/me/profile', protect, authorizeRoles('guide'), getMyGuideProfile);
router.post(
  '/profile',
  protect,
  authorizeRoles('guide'),
  guideProfileValidator,
  validateRequest,
  createGuideProfile
);
router.put('/profile', protect, authorizeRoles('guide'), updateGuideProfile);
router.get('/:id', cacheResponse({ ttlSeconds: 30, swrSeconds: 90 }), getGuideById);

export default router;
