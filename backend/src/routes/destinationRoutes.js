import { Router } from 'express';
import {
  createDestination,
  deleteDestination,
  getDestinationById,
  getDestinations,
  updateDestination,
} from '../controllers/destinationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { cacheResponse } from '../middleware/cacheMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';
import { destinationUpsertValidator } from '../validators/destinationValidators.js';

const router = Router();

router.get('/', cacheResponse({ ttlSeconds: 45, swrSeconds: 120 }), getDestinations);
router.get('/:id', cacheResponse({ ttlSeconds: 45, swrSeconds: 120 }), getDestinationById);

router.post(
  '/',
  protect,
  authorizeRoles('admin'),
  destinationUpsertValidator,
  validateRequest,
  createDestination
);
router.put(
  '/:id',
  protect,
  authorizeRoles('admin'),
  destinationUpsertValidator,
  validateRequest,
  updateDestination
);
router.delete('/:id', protect, authorizeRoles('admin'), deleteDestination);

export default router;
