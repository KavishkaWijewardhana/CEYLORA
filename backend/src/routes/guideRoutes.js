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
import validateRequest from '../middleware/validationMiddleware.js';
import { guideProfileValidator } from '../validators/partnerValidators.js';

const router = Router();

router.get('/', getGuides);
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
router.get('/:id', getGuideById);

export default router;
