import mongoose from 'mongoose';
import TourGuide from '../models/TourGuide.js';
import Destination from '../models/Destination.js';
import Review from '../models/Review.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPaginationMeta, escapeRegex, parsePagination } from '../utils/pagination.js';
import { generateUniqueSlug } from '../utils/slugify.js';
import { logActivity } from '../services/authService.js';

/**
 * GET /api/guides
 * Public listing of admin-approved tour guides.
 */
export const getGuides = asyncHandler(async (req, res) => {
  const {
    search,
    language,
    category,
    destination,
    maxDailyRate,
    minExperience,
    sort = 'rating',
  } = req.query;

  const { page, limit, skip } = parsePagination(req.query, 12);

  const filter = {
    approvalStatus: 'approved',
    isAvailable: true,
  };

  if (language && language !== 'All') {
    filter.languages = { $regex: new RegExp(`^${escapeRegex(language)}$`, 'i') };
  }

  if (category && category !== 'All') {
    filter.tourCategories = { $regex: new RegExp(escapeRegex(category), 'i') };
  }

  if (destination) {
    if (mongoose.Types.ObjectId.isValid(destination)) {
      filter.areasCovered = destination;
    } else {
      const destDoc = await Destination.findOne({ slug: destination.toLowerCase() }).select('_id').lean();
      if (!destDoc) {
        return ApiResponse.success(res, {
          message: 'Tour guides retrieved successfully',
          data: { items: [] },
          pagination: buildPaginationMeta(page, limit, 0),
        });
      }
      filter.areasCovered = destDoc._id;
    }
  }

  if (maxDailyRate !== undefined && maxDailyRate !== '') {
    filter['pricing.dailyRate'] = { $lte: Number(maxDailyRate) };
  }

  if (minExperience !== undefined && minExperience !== '') {
    filter.experienceYears = { $gte: Number(minExperience) };
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { fullName: regex },
      { bio: regex },
      { languages: regex },
      { tourCategories: regex },
      { services: regex },
    ];
  }

  const sortOptions = {
    rating: { averageRating: -1, reviewCount: -1 },
    experience_desc: { experienceYears: -1, averageRating: -1 },
    price_asc: { 'pricing.dailyRate': 1, averageRating: -1 },
    price_desc: { 'pricing.dailyRate': -1, averageRating: -1 },
  };
  const sortBy = sortOptions[sort] || sortOptions.rating;

  const [guides, total] = await Promise.all([
    TourGuide.find(filter)
      .select(
        'fullName slug profileImage bio experienceYears languages tourCategories pricing averageRating reviewCount areasCovered isAvailable'
      )
      .populate('areasCovered', 'name slug province')
      .sort(sortBy)
      .skip(skip)
      .limit(limit)
      .lean(),
    TourGuide.countDocuments(filter),
  ]);

  return ApiResponse.success(res, {
    message: 'Tour guides retrieved successfully',
    data: { items: guides },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * GET /api/guides/me/profile
 * Returns the authenticated guide's own profile (regardless of approvalStatus).
 */
export const getMyGuideProfile = asyncHandler(async (req, res) => {
  const guide = await TourGuide.findOne({ user: req.user._id })
    .populate('areasCovered', 'name slug province')
    .lean();

  return ApiResponse.success(res, {
    message: guide ? 'Guide profile retrieved' : 'No guide profile created yet',
    data: { guide: guide || null },
  });
});

/**
 * POST /api/guides/profile
 * Creates a tour guide profile for the authenticated guide partner (starts as pending).
 */
export const createGuideProfile = asyncHandler(async (req, res) => {
  const existing = await TourGuide.findOne({ user: req.user._id }).select('_id').lean();
  if (existing) {
    throw new ApiError(409, 'Your guide profile already exists. Please use update instead.');
  }

  const slug = await generateUniqueSlug(TourGuide, req.body.fullName);

  const guide = await TourGuide.create({
    user: req.user._id,
    fullName: req.body.fullName,
    slug,
    profileImage: req.body.profileImage || { url: '', publicId: '' },
    bio: req.body.bio,
    experienceYears: Number(req.body.experienceYears),
    languages: req.body.languages,
    certifications: req.body.certifications || [],
    areasCovered: req.body.areasCovered,
    tourCategories: req.body.tourCategories || [],
    services: req.body.services || [],
    pricing: {
      dailyRate: Number(req.body.pricing.dailyRate),
      hourlyRate: Number(req.body.pricing.hourlyRate),
      currency: 'USD',
    },
    unavailableDates: req.body.unavailableDates || [],
    approvalStatus: 'pending',
    isAvailable: req.body.isAvailable !== undefined ? Boolean(req.body.isAvailable) : true,
  });

  await logActivity({
    actor: req.user._id,
    action: 'GUIDE_PROFILE_SUBMITTED',
    entityType: 'TourGuide',
    entityId: guide._id,
    metadata: { fullName: guide.fullName },
    req,
  });

  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Guide profile submitted for administrator approval.',
    data: { guide },
  });
});

/**
 * PUT /api/guides/profile
 * Updates the authenticated guide's profile or availability calendar.
 */
export const updateGuideProfile = asyncHandler(async (req, res) => {
  const guide = await TourGuide.findOne({ user: req.user._id });
  if (!guide) {
    throw new ApiError(404, 'Guide profile not found. Please create your profile first.');
  }

  const fields = [
    'fullName',
    'profileImage',
    'bio',
    'experienceYears',
    'languages',
    'certifications',
    'areasCovered',
    'tourCategories',
    'services',
    'pricing',
    'unavailableDates',
    'isAvailable',
  ];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      guide[field] = req.body[field];
    }
  });

  if (req.body.fullName) {
    guide.slug = await generateUniqueSlug(TourGuide, req.body.fullName, guide._id);
  }

  if (guide.approvalStatus === 'rejected') {
    guide.approvalStatus = 'pending';
    guide.rejectionReason = '';
  }

  await guide.save();

  return ApiResponse.success(res, {
    message:
      guide.approvalStatus === 'pending'
        ? 'Guide profile updated and queued for administrator review.'
        : 'Guide profile updated successfully.',
    data: { guide },
  });
});

/**
 * GET /api/guides/:id
 * Public guide details strictly requiring approvalStatus === 'approved'.
 */
export const getGuideById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id.toLowerCase() };

  const guide = await TourGuide.findOne({
    ...query,
    approvalStatus: 'approved',
  })
    .select('-rejectionReason -approvedBy')
    .populate('areasCovered', 'name slug province district mainImage')
    .lean();

  if (!guide) {
    throw new ApiError(404, 'Approved tour guide not found');
  }

  const reviews = await Review.find({
    targetType: 'TourGuide',
    targetId: guide._id,
    moderationStatus: 'published',
  })
    .populate('user', 'fullName avatar country')
    .sort({ createdAt: -1 })
    .limit(12)
    .lean();

  return ApiResponse.success(res, {
    message: 'Tour guide profile retrieved successfully',
    data: {
      guide,
      reviews,
    },
  });
});
