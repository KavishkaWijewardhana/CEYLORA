import User from '../models/User.js';
import Destination from '../models/Destination.js';
import Hotel from '../models/Hotel.js';
import Room from '../models/Room.js';
import TourGuide from '../models/TourGuide.js';
import HotelBooking from '../models/HotelBooking.js';
import GuideBooking from '../models/GuideBooking.js';
import Review from '../models/Review.js';
import ContactMessage from '../models/ContactMessage.js';
import ActivityLog from '../models/ActivityLog.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPaginationMeta, escapeRegex, parsePagination } from '../utils/pagination.js';
import { logActivity } from '../services/authService.js';
import { createNotification } from '../services/notificationService.js';
import { recalculateTargetRating } from '../services/reviewService.js';

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const buildSixMonthBuckets = () => {
  const now = new Date();
  const buckets = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    buckets.push({
      key: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`,
      label: `${MONTH_LABELS[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(-2)}`,
      start: d,
    });
  }
  return buckets;
};

/**
 * GET /api/admin/dashboard
 * Returns overview KPI cards and Recharts analytics directly aggregated from MongoDB.
 */
export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const buckets = buildSixMonthBuckets();
  const sinceDate = buckets[0].start;

  const [
    totalTourists,
    totalHotels,
    totalGuides,
    totalDestinations,
    hotelBookingsCount,
    guideBookingsCount,
    pendingHotels,
    pendingGuides,
    confirmedHotelBookings,
    acceptedGuideBookings,
    hotelRevenueAgg,
    guideRevenueAgg,
    monthlyHotelAgg,
    monthlyGuideAgg,
    monthlyUsersAgg,
    popularDestinations,
    hotelStatusAgg,
    guideStatusAgg,
  ] = await Promise.all([
    User.countDocuments({ role: 'tourist' }),
    Hotel.countDocuments(),
    TourGuide.countDocuments(),
    Destination.countDocuments(),
    HotelBooking.countDocuments(),
    GuideBooking.countDocuments(),
    Hotel.countDocuments({ approvalStatus: 'pending' }),
    TourGuide.countDocuments({ approvalStatus: 'pending' }),
    HotelBooking.countDocuments({ status: { $in: ['confirmed', 'completed'] } }),
    GuideBooking.countDocuments({ status: { $in: ['accepted', 'completed'] } }),
    HotelBooking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
    GuideBooking.aggregate([
      { $match: { status: { $in: ['accepted', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
    HotelBooking.aggregate([
      { $match: { createdAt: { $gte: sinceDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
          value: { $sum: '$totalPrice' },
        },
      },
    ]),
    GuideBooking.aggregate([
      { $match: { createdAt: { $gte: sinceDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
          value: { $sum: '$totalPrice' },
        },
      },
    ]),
    User.aggregate([
      { $match: { createdAt: { $gte: sinceDate } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          users: { $sum: 1 },
        },
      },
    ]),
    Destination.find({})
      .select('name province averageRating reviewCount')
      .sort({ reviewCount: -1, averageRating: -1 })
      .limit(6)
      .lean(),
    HotelBooking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    GuideBooking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  const hotelMap = new Map(monthlyHotelAgg.map((r) => [r._id, r]));
  const guideMap = new Map(monthlyGuideAgg.map((r) => [r._id, r]));
  const userMap = new Map(monthlyUsersAgg.map((r) => [r._id, r.users]));

  const monthlyBookingTrends = buckets.map((b) => {
    const h = hotelMap.get(b.key) || { count: 0, value: 0 };
    const g = guideMap.get(b.key) || { count: 0, value: 0 };
    return {
      month: b.label,
      hotelBookings: h.count,
      guideBookings: g.count,
      totalValue: Number((h.value + g.value).toFixed(2)),
    };
  });

  const userRegistrationTrends = buckets.map((b) => ({
    month: b.label,
    registrations: userMap.get(b.key) || 0,
  }));

  const statusTotals = new Map();
  [...hotelStatusAgg, ...guideStatusAgg].forEach((row) => {
    const label = row._id === 'accepted' ? 'confirmed' : row._id;
    statusTotals.set(label, (statusTotals.get(label) || 0) + row.count);
  });

  const bookingStatusDistribution = Array.from(statusTotals.entries()).map(([name, value]) => ({
    name,
    value,
  }));

  const totalBookingValue = Number(
    ((hotelRevenueAgg[0]?.total || 0) + (guideRevenueAgg[0]?.total || 0)).toFixed(2)
  );

  return ApiResponse.success(res, {
    message: 'Admin dashboard metrics retrieved',
    data: {
      overview: {
        totalTourists,
        totalHotels,
        totalGuides,
        totalDestinations,
        totalBookings: hotelBookingsCount + guideBookingsCount,
        hotelBookingsCount,
        guideBookingsCount,
        pendingApprovals: pendingHotels + pendingGuides,
        confirmedBookings: confirmedHotelBookings + acceptedGuideBookings,
        totalBookingValue,
      },
      charts: {
        monthlyBookingTrends,
        userRegistrationTrends,
        popularDestinations: popularDestinations.map((d) => ({
          name: d.name,
          reviews: d.reviewCount,
          rating: d.averageRating,
        })),
        bookingStatusDistribution,
      },
    },
  });
});

/**
 * GET /api/admin/users
 * Lists users with role, accountStatus, and search filtering.
 */
export const getAdminUsers = asyncHandler(async (req, res) => {
  const { role, status, search } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 20);

  const filter = {};
  if (role && ['tourist', 'hotel', 'guide', 'admin'].includes(role)) {
    filter.role = role;
  }
  if (status && ['active', 'suspended', 'pending'].includes(status)) {
    filter.accountStatus = status;
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ fullName: regex }, { email: regex }, { country: regex }];
  }

  const [items, total] = await Promise.all([
    User.find(filter).select('-password -resetPasswordToken -resetPasswordExpire').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  return ApiResponse.success(res, {
    message: 'Users retrieved successfully',
    data: { items },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * PATCH /api/admin/users/:id/status
 * Activates or suspends a user account.
 */
export const updateUserAccountStatus = asyncHandler(async (req, res) => {
  const { accountStatus } = req.body;
  if (!['active', 'suspended'].includes(accountStatus)) {
    throw new ApiError(400, 'accountStatus must be active or suspended');
  }

  if (String(req.params.id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot suspend your own administrator account');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { accountStatus },
    { new: true }
  ).select('-password');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  await Promise.all([
    logActivity({
      actor: req.user._id,
      action: accountStatus === 'suspended' ? 'USER_SUSPENDED' : 'USER_ACTIVATED',
      entityType: 'User',
      entityId: user._id,
      metadata: { email: user.email, accountStatus },
      req,
    }),
    createNotification({
      recipient: user._id,
      type: 'system',
      title: accountStatus === 'active' ? 'Account Activated' : 'Account Suspended',
      message:
        accountStatus === 'active'
          ? 'Your Ceylon Escape account has been activated.'
          : 'Your account has been suspended by an administrator.',
    }),
  ]);

  return ApiResponse.success(res, {
    message: `User account ${accountStatus}`,
    data: { user },
  });
});

/**
 * GET /api/admin/hotels
 */
export const getAdminHotels = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 20);

  const filter = {};
  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    filter.approvalStatus = status;
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { address: regex }];
  }

  const [hotels, total] = await Promise.all([
    Hotel.find(filter)
      .populate('owner', 'fullName email phone')
      .populate('destination', 'name province')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Hotel.countDocuments(filter),
  ]);

  const hotelIds = hotels.map((h) => h._id);
  const roomCounts = hotelIds.length
    ? await Room.aggregate([
        { $match: { hotel: { $in: hotelIds } } },
        { $group: { _id: '$hotel', count: { $sum: 1 } } },
      ])
    : [];
  const countMap = new Map(roomCounts.map((r) => [String(r._id), r.count]));

  return ApiResponse.success(res, {
    message: 'Admin hotels retrieved successfully',
    data: {
      items: hotels.map((h) => ({ ...h, roomTypeCount: countMap.get(String(h._id)) || 0 })),
    },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * GET /api/admin/guides
 */
export const getAdminGuides = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 20);

  const filter = {};
  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    filter.approvalStatus = status;
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ fullName: regex }, { bio: regex }];
  }

  const [items, total] = await Promise.all([
    TourGuide.find(filter)
      .populate('user', 'fullName email phone accountStatus')
      .populate('areasCovered', 'name province')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    TourGuide.countDocuments(filter),
  ]);

  return ApiResponse.success(res, {
    message: 'Admin tour guides retrieved successfully',
    data: { items },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * PATCH /api/admin/hotels/:id/approval
 */
export const approveOrRejectHotel = asyncHandler(async (req, res) => {
  const { status, rejectionReason = '' } = req.body;

  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) {
    throw new ApiError(404, 'Hotel not found');
  }

  hotel.approvalStatus = status;
  hotel.rejectionReason = status === 'rejected' ? rejectionReason : '';
  hotel.approvedBy = req.user._id;
  hotel.approvedAt = status === 'approved' ? new Date() : null;
  await hotel.save();

  await Promise.all([
    logActivity({
      actor: req.user._id,
      action: status === 'approved' ? 'HOTEL_APPROVED' : 'HOTEL_REJECTED',
      entityType: 'Hotel',
      entityId: hotel._id,
      metadata: { name: hotel.name, rejectionReason: hotel.rejectionReason },
      req,
    }),
    createNotification({
      recipient: hotel.owner,
      type: 'approval',
      title: status === 'approved' ? 'Hotel Listing Approved' : 'Hotel Listing Needs Attention',
      message:
        status === 'approved'
          ? `Congratulations! "${hotel.name}" is now approved and live for travelers.`
          : `"${hotel.name}" was not approved: ${hotel.rejectionReason}`,
      link: '/hotel/manage',
    }),
  ]);

  return ApiResponse.success(res, {
    message: `Hotel ${status} successfully`,
    data: { hotel },
  });
});

/**
 * PATCH /api/admin/guides/:id/approval
 */
export const approveOrRejectGuide = asyncHandler(async (req, res) => {
  const { status, rejectionReason = '' } = req.body;

  const guide = await TourGuide.findById(req.params.id);
  if (!guide) {
    throw new ApiError(404, 'Tour guide profile not found');
  }

  guide.approvalStatus = status;
  guide.rejectionReason = status === 'rejected' ? rejectionReason : '';
  guide.approvedBy = req.user._id;
  guide.approvedAt = status === 'approved' ? new Date() : null;
  await guide.save();

  await Promise.all([
    logActivity({
      actor: req.user._id,
      action: status === 'approved' ? 'GUIDE_APPROVED' : 'GUIDE_REJECTED',
      entityType: 'TourGuide',
      entityId: guide._id,
      metadata: { fullName: guide.fullName, rejectionReason: guide.rejectionReason },
      req,
    }),
    createNotification({
      recipient: guide.user,
      type: 'approval',
      title: status === 'approved' ? 'Tour Guide Profile Approved' : 'Guide Profile Needs Revision',
      message:
        status === 'approved'
          ? 'Your Ceylon Escape tour guide profile is now verified and publicly discoverable.'
          : `Your tour guide profile was not approved: ${guide.rejectionReason}`,
      link: '/guide/manage-profile',
    }),
  ]);

  return ApiResponse.success(res, {
    message: `Tour guide ${status} successfully`,
    data: { guide },
  });
});

/**
 * GET /api/admin/bookings
 * Lists hotel or guide bookings for administrative oversight.
 */
export const getAdminBookings = asyncHandler(async (req, res) => {
  const { type = 'hotel', status } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 20);

  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }

  if (type === 'guide') {
    const [items, total] = await Promise.all([
      GuideBooking.find(filter)
        .populate('tourist', 'fullName email')
        .populate('guide', 'fullName')
        .populate('destination', 'name province')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      GuideBooking.countDocuments(filter),
    ]);
    return ApiResponse.success(res, {
      message: 'Guide bookings retrieved',
      data: { type: 'guide', items },
      pagination: buildPaginationMeta(page, limit, total),
    });
  }

  const [items, total] = await Promise.all([
    HotelBooking.find(filter)
      .populate('tourist', 'fullName email')
      .populate('hotel', 'name')
      .populate('room', 'roomType')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    HotelBooking.countDocuments(filter),
  ]);

  return ApiResponse.success(res, {
    message: 'Hotel bookings retrieved',
    data: { type: 'hotel', items },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * GET /api/admin/reviews
 * Lists all reviews across targets for moderation.
 */
export const getAdminReviews = asyncHandler(async (req, res) => {
  const { moderationStatus } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 20);

  const filter = {};
  if (moderationStatus && ['published', 'flagged', 'hidden'].includes(moderationStatus)) {
    filter.moderationStatus = moderationStatus;
  }

  const [items, total] = await Promise.all([
    Review.find(filter)
      .populate('user', 'fullName email')
      .populate('targetId', 'name fullName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments(filter),
  ]);

  return ApiResponse.success(res, {
    message: 'Reviews retrieved for moderation',
    data: { items },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * PATCH /api/admin/reviews/:id/moderation
 * Updates moderationStatus ('published', 'flagged', 'hidden') and recalculates target rating.
 */
export const moderateReview = asyncHandler(async (req, res) => {
  const { moderationStatus } = req.body;
  if (!['published', 'flagged', 'hidden'].includes(moderationStatus)) {
    throw new ApiError(400, 'Invalid moderationStatus');
  }

  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { moderationStatus },
    { new: true }
  );

  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  await Promise.all([
    recalculateTargetRating(review.targetType, review.targetId),
    logActivity({
      actor: req.user._id,
      action: 'REVIEW_MODERATED',
      entityType: 'Review',
      entityId: review._id,
      metadata: { moderationStatus },
      req,
    }),
  ]);

  return ApiResponse.success(res, {
    message: `Review marked as ${moderationStatus}`,
    data: { review },
  });
});

/**
 * GET /api/admin/reports
 * Returns detailed province, top-partner revenue reports and contact desk inquiries.
 */
export const getAdminReports = asyncHandler(async (_req, res) => {
  const [provinceStats, topHotels, topGuides, contactMessages] = await Promise.all([
    Destination.aggregate([
      {
        $group: {
          _id: '$province',
          destinations: { $sum: 1 },
          avgRating: { $avg: '$averageRating' },
        },
      },
      { $sort: { destinations: -1 } },
    ]),
    HotelBooking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      {
        $group: {
          _id: '$hotel',
          bookings: { $sum: 1 },
          revenue: { $sum: '$totalPrice' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'hotels',
          localField: '_id',
          foreignField: '_id',
          as: 'hotel',
        },
      },
      { $unwind: '$hotel' },
      {
        $project: {
          _id: 1,
          name: '$hotel.name',
          bookings: 1,
          revenue: 1,
        },
      },
    ]),
    GuideBooking.aggregate([
      { $match: { status: { $in: ['accepted', 'completed'] } } },
      {
        $group: {
          _id: '$guide',
          bookings: { $sum: 1 },
          revenue: { $sum: '$totalPrice' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'tourguides',
          localField: '_id',
          foreignField: '_id',
          as: 'guide',
        },
      },
      { $unwind: '$guide' },
      {
        $project: {
          _id: 1,
          name: '$guide.fullName',
          bookings: 1,
          revenue: 1,
        },
      },
    ]),
    ContactMessage.find({}).sort({ createdAt: -1 }).limit(30).lean(),
  ]);

  return ApiResponse.success(res, {
    message: 'Admin reports generated',
    data: {
      provinceStats: provinceStats.map((p) => ({
        province: p._id,
        destinations: p.destinations,
        avgRating: Number((p.avgRating || 0).toFixed(1)),
      })),
      topHotels,
      topGuides,
      contactMessages,
    },
  });
});

/**
 * PATCH /api/admin/contact-messages/:id
 */
export const updateContactMessageStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['new', 'read', 'replied'].includes(status)) {
    throw new ApiError(400, 'Status must be new, read, or replied');
  }

  const msg = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );

  if (!msg) {
    throw new ApiError(404, 'Contact message not found');
  }

  return ApiResponse.success(res, {
    message: 'Inquiry status updated',
    data: { contactMessage: msg },
  });
});

/**
 * GET /api/admin/activity-logs
 */
export const getActivityLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 25);

  const [items, total] = await Promise.all([
    ActivityLog.find({})
      .populate('actor', 'fullName email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ActivityLog.countDocuments(),
  ]);

  return ApiResponse.success(res, {
    message: 'Activity logs retrieved',
    data: { items },
    pagination: buildPaginationMeta(page, limit, total),
  });
});
