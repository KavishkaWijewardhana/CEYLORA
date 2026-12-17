import { Router } from 'express';
import {
  approveOrRejectGuide,
  approveOrRejectHotel,
  getActivityLogs,
  getAdminBookings,
  getAdminDashboard,
  getAdminGuides,
  getAdminHotels,
  getAdminReports,
  getAdminReviews,
  getAdminUsers,
  moderateReview,
  updateContactMessageStatus,
  updateUserAccountStatus,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import validateRequest from '../middleware/validationMiddleware.js';
import { approvalDecisionValidator } from '../validators/partnerValidators.js';

const router = Router();

router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAdminUsers);
router.patch('/users/:id/status', updateUserAccountStatus);

router.get('/hotels', getAdminHotels);
router.get('/guides', getAdminGuides);
router.patch('/hotels/:id/approval', approvalDecisionValidator, validateRequest, approveOrRejectHotel);
router.patch('/guides/:id/approval', approvalDecisionValidator, validateRequest, approveOrRejectGuide);

router.get('/bookings', getAdminBookings);
router.get('/reviews', getAdminReviews);
router.patch('/reviews/:id/moderation', moderateReview);
router.get('/reports', getAdminReports);
router.patch('/contact-messages/:id', updateContactMessageStatus);
router.get('/activity-logs', getActivityLogs);

export default router;
