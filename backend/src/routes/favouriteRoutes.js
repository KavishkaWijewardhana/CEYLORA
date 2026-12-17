import { Router } from 'express';
import {
  getMyFavourites,
  removeFavourite,
  toggleFavourite,
} from '../controllers/favouriteController.js';
import { protect } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';
import { favouriteValidator } from '../validators/bookingValidators.js';

const router = Router();

router.use(protect);

router.get('/', getMyFavourites);
router.post('/', favouriteValidator, validateRequest, toggleFavourite);
router.delete('/:id', removeFavourite);

export default router;
