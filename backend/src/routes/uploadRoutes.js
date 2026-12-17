import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';
import { uploadMultipleImages, uploadSingleImage } from '../controllers/uploadController.js';

const router = Router();

router.post('/image', protect, upload.single('image'), uploadSingleImage);
router.post('/images', protect, upload.array('images', 6), uploadMultipleImages);

export default router;
