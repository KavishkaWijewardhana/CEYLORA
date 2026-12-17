import { Router } from 'express';
import {
  getHomeData,
  submitContactMessage,
  subscribeNewsletter,
} from '../controllers/publicController.js';
import { cacheResponse } from '../middleware/cacheMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';
import { contactValidator, newsletterValidator } from '../validators/publicValidators.js';

const router = Router();

router.get('/public/home', cacheResponse({ ttlSeconds: 45, swrSeconds: 120 }), getHomeData);
router.post('/contact', contactValidator, validateRequest, submitContactMessage);
router.post('/newsletter', newsletterValidator, validateRequest, subscribeNewsletter);

export default router;
