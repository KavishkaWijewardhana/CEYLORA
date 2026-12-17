import { Router } from 'express';
import {
  getHomeData,
  submitContactMessage,
  subscribeNewsletter,
} from '../controllers/publicController.js';
import validateRequest from '../middleware/validationMiddleware.js';
import { contactValidator, newsletterValidator } from '../validators/publicValidators.js';

const router = Router();

router.get('/public/home', getHomeData);
router.post('/contact', contactValidator, validateRequest, submitContactMessage);
router.post('/newsletter', newsletterValidator, validateRequest, subscribeNewsletter);

export default router;
