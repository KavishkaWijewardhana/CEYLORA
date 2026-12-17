import { Router } from 'express';
import {
  createHotel,
  deleteHotel,
  getHotelById,
  getHotels,
  getMyHotel,
  updateHotel,
} from '../controllers/hotelController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { cacheResponse } from '../middleware/cacheMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';
import { hotelUpsertValidator } from '../validators/partnerValidators.js';

const router = Router();

router.get('/', cacheResponse({ ttlSeconds: 30, swrSeconds: 90 }), getHotels);
router.get('/owner/my-hotel', protect, authorizeRoles('hotel'), getMyHotel);
router.post('/', protect, authorizeRoles('hotel'), hotelUpsertValidator, validateRequest, createHotel);
router.put(
  '/:id',
  protect,
  authorizeRoles('hotel', 'admin'),
  hotelUpsertValidator,
  validateRequest,
  updateHotel
);
router.delete('/:id', protect, authorizeRoles('admin'), deleteHotel);
router.get('/:id', cacheResponse({ ttlSeconds: 30, swrSeconds: 90 }), getHotelById);

export default router;
