import Destination from '../models/Destination.js';
import GuideBooking from '../models/GuideBooking.js';
import TourGuide from '../models/TourGuide.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { generateBookingCode } from '../services/bookingService.js';
import { logActivity } from '../services/authService.js';
import { createNotification } from '../services/notificationService.js';

/**
 * POST /api/guide-bookings
 * Submits a tour guide booking request after validating approval, availability, and date conflicts.
 */
export const createGuideBooking = asyncHandler(async (req, res) => {
  const {
    guideId,
    destinationId,
    tourDate,
    durationType,
    durationValue,
    numberOfTourists,
    tourPackage,
    specialRequirements,
  } = req.body;

  const guide = await TourGuide.findOne({
    _id: guideId,
    approvalStatus: 'approved',
  });

  if (!guide) {
    throw new ApiError(404, 'Approved tour guide not found');
  }

  if (!guide.isAvailable) {
    throw new ApiError(400, 'This tour guide is currently not accepting new bookings');
  }

  const destination = await Destination.findById(destinationId).select('_id name').lean();
  if (!destination) {
    throw new ApiError(404, 'Selected destination not found');
  }

  const parsedDate = new Date(tourDate);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(400, 'Invalid tour date');
  }

  const normalizedDate = new Date(
    Date.UTC(parsedDate.getUTCFullYear(), parsedDate.getUTCMonth(), parsedDate.getUTCDate())
  );
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  if (normalizedDate < todayUtc) {
    throw new ApiError(400, 'Tour date cannot be in the past');
  }

  const requestedDayKey = normalizedDate.toISOString().split('T')[0];
  const isBlocked = (guide.unavailableDates || []).some(
    (d) => new Date(d).toISOString().split('T')[0] === requestedDayKey
  );

  if (isBlocked) {
    throw new ApiError(409, 'This tour guide is unavailable on the selected date');
  }

  const conflictingAccepted = await GuideBooking.findOne({
    guide: guide._id,
    tourDate: normalizedDate,
    status: 'accepted',
  })
    .select('_id')
    .lean();

  if (conflictingAccepted) {
    throw new ApiError(409, 'This tour guide already has a confirmed tour on the selected date');
  }

  const unitRate =
    durationType === 'hourly' ? guide.pricing.hourlyRate : guide.pricing.dailyRate;
  const totalPrice = Number((unitRate * Number(durationValue)).toFixed(2));

  const booking = await GuideBooking.create({
    bookingCode: generateBookingCode('CEG'),
    tourist: req.user._id,
    guide: guide._id,
    destination: destination._id,
    tourDate: normalizedDate,
    durationType,
    durationValue: Number(durationValue),
    numberOfTourists: Number(numberOfTourists),
    tourPackage,
    specialRequirements: specialRequirements || '',
    totalPrice,
    status: 'pending',
    paymentStatus: 'unpaid',
  });

  await Promise.all([
    logActivity({
      actor: req.user._id,
      action: 'GUIDE_BOOKING_CREATED',
      entityType: 'GuideBooking',
      entityId: booking._id,
      metadata: { bookingCode: booking.bookingCode, totalPrice },
      req,
    }),
    createNotification({
      recipient: guide.user,
      type: 'booking',
      title: 'New Tour Guide Request',
      message: `${req.user.fullName} requested a ${tourPackage} tour in ${destination.name}.`,
      link: '/guide/bookings',
    }),
  ]);

  const populated = await GuideBooking.findById(booking._id)
    .populate('guide', 'fullName slug profileImage pricing')
    .populate('destination', 'name province')
    .lean();

  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Tour guide request sent successfully',
    data: { booking: populated },
  });
});

/**
 * GET /api/guide-bookings/my-bookings
 * Lists tour guide bookings for the authenticated tourist.
 */
export const getMyGuideBookings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 12);
  const filter = { tourist: req.user._id };

  const [items, total] = await Promise.all([
    GuideBooking.find(filter)
      .populate('guide', 'fullName slug profileImage languages pricing')
      .populate('destination', 'name province')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    GuideBooking.countDocuments(filter),
  ]);

  return ApiResponse.success(res, {
    message: 'Your guide bookings retrieved',
    data: { items },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * GET /api/guide-bookings/guide
 * Lists incoming and accepted tour requests for the authenticated tour guide.
 */
export const getGuideBookings = asyncHandler(async (req, res) => {
  const guide = await TourGuide.findOne({ user: req.user._id }).select('_id').lean();
  if (!guide) {
    return ApiResponse.success(res, {
      message: 'No guide profile found',
      data: { items: [] },
      pagination: buildPaginationMeta(1, 12, 0),
    });
  }

  const { status } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 15);
  const filter = { guide: guide._id };
  if (status && ['pending', 'accepted', 'rejected', 'cancelled', 'completed'].includes(status)) {
    filter.status = status;
  }

  const [items, total] = await Promise.all([
    GuideBooking.find(filter)
      .populate('tourist', 'fullName email phone country')
      .populate('destination', 'name province')
      .sort({ tourDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    GuideBooking.countDocuments(filter),
  ]);

  return ApiResponse.success(res, {
    message: 'Tour requests retrieved',
    data: { items },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * PATCH /api/guide-bookings/:id/status
 * Transitions guide booking status based on actor role (guide, tourist, or admin).
 */
export const updateGuideBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await GuideBooking.findById(req.params.id).populate('guide', 'user fullName');
  if (!booking) {
    throw new ApiError(404, 'Guide booking not found');
  }

  const isTourist = String(booking.tourist) === String(req.user._id);
  const isGuide = String(booking.guide?.user) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';

  if (status === 'cancelled') {
    if (!isTourist && !isAdmin) {
      throw new ApiError(403, 'Only the traveler or administrator can cancel this booking');
    }
    if (!['pending', 'accepted'].includes(booking.status)) {
      throw new ApiError(400, `Cannot cancel a booking that is already ${booking.status}`);
    }
  } else if (['accepted', 'rejected', 'completed'].includes(status)) {
    if (!isGuide && !isAdmin) {
      throw new ApiError(403, 'Only the assigned tour guide or administrator can perform this action');
    }
    if (status === 'completed' && booking.status !== 'accepted') {
      throw new ApiError(400, 'Only accepted tours can be marked completed');
    }
    if (status === 'accepted') {
      const conflict = await GuideBooking.findOne({
        _id: { $ne: booking._id },
        guide: booking.guide._id,
        tourDate: booking.tourDate,
        status: 'accepted',
      })
        .select('_id')
        .lean();
      if (conflict) {
        throw new ApiError(409, 'You already accepted another tour on this date');
      }
    }
  }

  booking.status = status;
  booking.statusUpdatedAt = new Date();
  await booking.save();

  const recipient = isTourist ? booking.guide?.user : booking.tourist;
  await createNotification({
    recipient,
    type: 'booking',
    title: `Tour Booking ${status.charAt(0).toUpperCase() + status.slice(1)}`,
    message: `Tour booking ${booking.bookingCode} is now ${status}.`,
    link: isTourist ? '/guide/bookings' : '/tourist/bookings',
  });

  return ApiResponse.success(res, {
    message: `Guide booking ${status}`,
    data: { booking },
  });
});
