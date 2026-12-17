import { Router } from 'express';
import {
  cancelHotelBooking,
  checkHotelAvailability,
  createHotelBooking,
  getHotelBookingById,
  getMyHotelBookings,
  getOwnerHotelBookings,
  updateHotelBookingStatus,
} from '../controllers/hotelBookingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';
import {
  createHotelBookingValidator,
  hotelBookingStatusValidator,
} from '../validators/bookingValidators.js';

const router = Router();

router.get('/availability', checkHotelAvailability);

router.use(protect);

router.post(
  '/',
  authorizeRoles('tourist'),
  createHotelBookingValidator,
  validateRequest,
  createHotelBooking
);
router.get('/my-bookings', authorizeRoles('tourist'), getMyHotelBookings);
router.get('/hotel-owner', authorizeRoles('hotel'), getOwnerHotelBookings);
router.get('/:id', getHotelBookingById);
router.patch(
  '/:id/status',
  authorizeRoles('hotel', 'admin'),
  hotelBookingStatusValidator,
  validateRequest,
  updateHotelBookingStatus
);
router.patch('/:id/cancel', authorizeRoles('tourist', 'admin'), cancelHotelBooking);

export default router;
