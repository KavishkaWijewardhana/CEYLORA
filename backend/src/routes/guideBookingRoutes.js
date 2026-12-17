import { Router } from 'express';
import {
  createGuideBooking,
  getGuideBookings,
  getMyGuideBookings,
  updateGuideBookingStatus,
} from '../controllers/guideBookingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';
import {
  createGuideBookingValidator,
  guideBookingStatusValidator,
} from '../validators/bookingValidators.js';

const router = Router();

router.use(protect);

router.post(
  '/',
  authorizeRoles('tourist'),
  createGuideBookingValidator,
  validateRequest,
  createGuideBooking
);
router.get('/my-bookings', authorizeRoles('tourist'), getMyGuideBookings);
router.get('/guide', authorizeRoles('guide'), getGuideBookings);
router.patch(
  '/:id/status',
  guideBookingStatusValidator,
  validateRequest,
  updateGuideBookingStatus
);

export default router;
