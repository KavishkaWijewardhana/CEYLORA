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
import validateRequest from '../middleware/validationMiddleware.js';
import { destinationUpsertValidator } from '../validators/destinationValidators.js';

const router = Router();

router.get('/', getDestinations);
router.get('/:id', getDestinationById);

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
