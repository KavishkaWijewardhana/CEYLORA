import { Router } from 'express';
import { createRoom, deleteRoom, getMyRooms, updateRoom } from '../controllers/roomController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';
import { roomUpsertValidator } from '../validators/partnerValidators.js';

const router = Router();

router.use(protect, authorizeRoles('hotel'));

router.get('/my-rooms', getMyRooms);
router.post('/', roomUpsertValidator, validateRequest, createRoom);
router.put('/:id', roomUpsertValidator, validateRequest, updateRoom);
router.delete('/:id', deleteRoom);

export default router;
