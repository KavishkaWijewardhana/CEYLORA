import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Destination from '../models/Destination.js';
import Hotel from '../models/Hotel.js';
import TourGuide from '../models/TourGuide.js';
import HotelBooking from '../models/HotelBooking.js';
import GuideBooking from '../models/GuideBooking.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { recalculateTargetRating } from '../services/reviewService.js';

/**
 * GET /api/reviews
 * Publicly lists published reviews filtered by targetType and targetId.
 */
export const getReviews = asyncHandler(async (req, res) => {
  const { targetType, targetId } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 10);

  const filter = { moderationStatus: 'published' };

  if (targetType && ['Destination', 'Hotel', 'TourGuide'].includes(targetType)) {
    filter.targetType = targetType;
  }

  if (targetId && mongoose.Types.ObjectId.isValid(targetId)) {
    filter.targetId = targetId;
  }

  const [items, total] = await Promise.all([
    Review.find(filter)
      .populate('user', 'fullName avatar country')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments(filter),
  ]);

  return ApiResponse.success(res, {
    message: 'Reviews retrieved successfully',
    data: { items },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * POST /api/reviews
 * Submits a review for Destination, Hotel, or TourGuide.
 * Hotel reviews require a verified (confirmed or completed) HotelBooking.
 * TourGuide reviews require a verified (accepted or completed) GuideBooking.
 */
export const createReview = asyncHandler(async (req, res) => {
  const { targetType, targetId, rating, comment, photos = [] } = req.body;

  if (targetType === 'Destination') {
    const dest = await Destination.findById(targetId).select('_id').lean();
    if (!dest) throw new ApiError(404, 'Destination not found');
  } else if (targetType === 'Hotel') {
    const hotel = await Hotel.findOne({ _id: targetId, approvalStatus: 'approved' }).select('_id').lean();
    if (!hotel) throw new ApiError(404, 'Approved hotel not found');
  } else if (targetType === 'TourGuide') {
    const guide = await TourGuide.findOne({ _id: targetId, approvalStatus: 'approved' }).select('_id').lean();
    if (!guide) throw new ApiError(404, 'Approved tour guide not found');
  }

  const existing = await Review.findOne({
    user: req.user._id,
    targetType,
    targetId,
  })
    .select('_id')
    .lean();

  if (existing) {
    throw new ApiError(409, 'You have already submitted a review for this item. Edit your existing review instead.');
  }

  let bookingRef = null;

  if (targetType === 'Hotel') {
    const verifiedBooking = await HotelBooking.findOne({
      tourist: req.user._id,
      hotel: targetId,
      status: { $in: ['confirmed', 'completed'] },
    })
      .select('_id')
      .lean();

    if (!verifiedBooking) {
      throw new ApiError(
        403,
        'Hotel reviews require a confirmed or completed hotel booking at this property.'
      );
    }
    bookingRef = verifiedBooking._id;
  }

  if (targetType === 'TourGuide') {
    const verifiedGuideBooking = await GuideBooking.findOne({
      tourist: req.user._id,
      guide: targetId,
      status: { $in: ['accepted', 'completed'] },
    })
      .select('_id')
      .lean();

    if (!verifiedGuideBooking) {
      throw new ApiError(
        403,
        'Tour guide reviews require an accepted or completed booking with this guide.'
      );
    }
    bookingRef = verifiedGuideBooking._id;
  }

  const review = await Review.create({
    user: req.user._id,
    targetType,
    targetId,
    bookingRef,
    rating: Number(rating),
    comment,
    photos,
    moderationStatus: 'published',
  });

  await recalculateTargetRating(targetType, targetId);

  const populated = await Review.findById(review._id)
    .populate('user', 'fullName avatar country')
    .lean();

  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Review published successfully',
    data: { review: populated },
  });
});

/**
 * PUT /api/reviews/:id
 * Allows the review author to edit their own review and recalculates target averageRating.
 */
export const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  if (String(review.user) !== String(req.user._id)) {
    throw new ApiError(403, 'You can only edit your own reviews');
  }

  if (req.body.rating !== undefined) review.rating = Number(req.body.rating);
  if (req.body.comment !== undefined) review.comment = req.body.comment;
  if (req.body.photos !== undefined) review.photos = req.body.photos;

  await review.save();
  await recalculateTargetRating(review.targetType, review.targetId);

  const populated = await Review.findById(review._id)
    .populate('user', 'fullName avatar country')
    .lean();

  return ApiResponse.success(res, {
    message: 'Review updated successfully',
    data: { review: populated },
  });
});

/**
 * DELETE /api/reviews/:id
 * Allows the review author or an admin to delete a review and recalculates averageRating.
 */
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found');
  }

  const isOwner = String(review.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You do not have permission to delete this review');
  }

  const { targetType, targetId } = review;
  await review.deleteOne();
  await recalculateTargetRating(targetType, targetId);

  return ApiResponse.success(res, {
    message: 'Review deleted successfully',
  });
});
