import mongoose from 'mongoose';
import Destination from '../models/Destination.js';
import Hotel from '../models/Hotel.js';
import Room from '../models/Room.js';
import TourGuide from '../models/TourGuide.js';
import Review from '../models/Review.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPaginationMeta, escapeRegex, parsePagination } from '../utils/pagination.js';
import { generateUniqueSlug } from '../utils/slugify.js';
import { logActivity } from '../services/authService.js';

/**
 * GET /api/destinations
 * Search, filter by province/category/activity/featured, sort, and paginate destinations.
 */
export const getDestinations = asyncHandler(async (req, res) => {
  const { search, province, category, activity, featured, sort = 'rating', fields } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 12);
  const isSummary = fields === 'summary';

  const filter = {};

  if (province && province !== 'All') {
    filter.province = province;
  }

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (activity) {
    filter.activities = { $regex: escapeRegex(activity), $options: 'i' };
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { name: regex },
      { district: regex },
      { province: regex },
      { category: regex },
      { shortSummary: regex },
      { activities: regex },
      { attractions: regex },
    ];
  }

  const sortOptions = {
    rating: { averageRating: -1, reviewCount: -1, name: 1 },
    popular: { reviewCount: -1, averageRating: -1 },
    name_asc: { name: 1 },
    newest: { createdAt: -1 },
  };
  const sortBy = sortOptions[sort] || sortOptions.rating;

  const listQuery = Destination.find(filter).sort(sortBy).skip(skip).limit(limit);
  if (isSummary) {
    listQuery.select(
      'name slug province district category shortSummary mainImage averageRating reviewCount isFeatured'
    );
  }

  const countPromise =
    Object.keys(filter).length === 0
      ? Destination.estimatedDocumentCount()
      : Destination.countDocuments(filter);

  const [destinations, total, provinceBreakdown] = await Promise.all([
    listQuery.lean(),
    countPromise,
    isSummary
      ? Promise.resolve([])
      : Destination.aggregate([
          { $group: { _id: '$province', count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ]),
  ]);

  return ApiResponse.success(res, {
    message: 'Destinations retrieved successfully',
    data: {
      items: destinations,
      ...(isSummary
        ? {}
        : {
            provinceCounts: provinceBreakdown.reduce((acc, row) => {
              acc[row._id] = row.count;
              return acc;
            }, {}),
          }),
    },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * GET /api/destinations/:id
 * Fetch full destination details (by ObjectId or slug).
 */
export const getDestinationById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id.toLowerCase() };

  const destination = await Destination.findOne(query)
    .populate('nearbyDestinations', 'name slug province district category mainImage averageRating reviewCount')
    .lean();

  if (!destination) {
    throw new ApiError(404, 'Destination not found');
  }

  const [relatedHotelsRaw, availableGuides, reviews] = await Promise.all([
    Hotel.find({
      destination: destination._id,
      approvalStatus: 'approved',
      isActive: true,
    })
      .select({
        name: 1,
        slug: 1,
        description: 1,
        destination: 1,
        starCategory: 1,
        facilities: { $slice: 4 },
        images: { $slice: 1 },
        averageRating: 1,
        reviewCount: 1,
      })
      .sort({ averageRating: -1, reviewCount: -1 })
      .limit(6)
      .lean(),
    TourGuide.find({
      areasCovered: destination._id,
      approvalStatus: 'approved',
      isAvailable: true,
    })
      .select(
        'fullName slug profileImage bio experienceYears languages tourCategories pricing averageRating reviewCount'
      )
      .sort({ averageRating: -1, experienceYears: -1 })
      .limit(6)
      .lean(),
    Review.find({
      targetType: 'Destination',
      targetId: destination._id,
      moderationStatus: 'published',
    })
      .populate('user', 'fullName avatar country')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),
  ]);

  const hotelIds = relatedHotelsRaw.map((h) => h._id);
  const minPrices = hotelIds.length
    ? await Room.aggregate([
        { $match: { hotel: { $in: hotelIds }, isAvailable: true } },
        { $group: { _id: '$hotel', startingPrice: { $min: '$pricePerNight' } } },
      ])
    : [];

  const priceMap = new Map(minPrices.map((row) => [String(row._id), row.startingPrice]));
  const relatedHotels = relatedHotelsRaw.map((hotel) => ({
    ...hotel,
    startingPrice: priceMap.get(String(hotel._id)) ?? null,
  }));

  return ApiResponse.success(res, {
    message: 'Destination details retrieved successfully',
    data: {
      destination,
      relatedHotels,
      availableGuides,
      reviews,
    },
  });
});

/**
 * POST /api/destinations
 * Creates a new Sri Lankan destination (Admin only).
 */
export const createDestination = asyncHandler(async (req, res) => {
  const existingName = await Destination.findOne({
    name: { $regex: new RegExp(`^${escapeRegex(req.body.name.trim())}$`, 'i') },
  })
    .select('_id')
    .lean();

  if (existingName) {
    throw new ApiError(409, 'A destination with this name already exists');
  }

  const slug = await generateUniqueSlug(Destination, req.body.name);

  const destination = await Destination.create({
    name: req.body.name,
    slug,
    province: req.body.province,
    district: req.body.district,
    category: req.body.category,
    shortSummary: req.body.shortSummary,
    description: req.body.description,
    mainImage: req.body.mainImage,
    gallery: req.body.gallery || [],
    coordinates: {
      lat: Number(req.body.coordinates.lat),
      lng: Number(req.body.coordinates.lng),
    },
    attractions: req.body.attractions || [],
    activities: req.body.activities || [],
    bestTimeToVisit: req.body.bestTimeToVisit,
    estimatedExpense: req.body.estimatedExpense || undefined,
    travelTips: req.body.travelTips || [],
    isFeatured: Boolean(req.body.isFeatured),
  });

  await logActivity({
    actor: req.user._id,
    action: 'DESTINATION_CREATED',
    entityType: 'Destination',
    entityId: destination._id,
    metadata: { name: destination.name, province: destination.province },
    req,
  });

  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Destination created successfully',
    data: { destination },
  });
});

/**
 * PUT /api/destinations/:id
 * Updates a Sri Lankan destination (Admin only).
 */
export const updateDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.findById(req.params.id);
  if (!destination) {
    throw new ApiError(404, 'Destination not found');
  }

  const fields = [
    'name',
    'province',
    'district',
    'category',
    'shortSummary',
    'description',
    'mainImage',
    'gallery',
    'coordinates',
    'attractions',
    'activities',
    'bestTimeToVisit',
    'estimatedExpense',
    'travelTips',
    'isFeatured',
  ];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      destination[field] = req.body[field];
    }
  });

  if (req.body.name) {
    destination.slug = await generateUniqueSlug(Destination, req.body.name, destination._id);
  }

  await destination.save();

  await logActivity({
    actor: req.user._id,
    action: 'DESTINATION_UPDATED',
    entityType: 'Destination',
    entityId: destination._id,
    metadata: { name: destination.name },
    req,
  });

  return ApiResponse.success(res, {
    message: 'Destination updated successfully',
    data: { destination },
  });
});

/**
 * DELETE /api/destinations/:id
 * Deletes a destination (Admin only).
 */
export const deleteDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.findByIdAndDelete(req.params.id);
  if (!destination) {
    throw new ApiError(404, 'Destination not found');
  }

  await logActivity({
    actor: req.user._id,
    action: 'DESTINATION_DELETED',
    entityType: 'Destination',
    entityId: destination._id,
    metadata: { name: destination.name },
    req,
  });

  return ApiResponse.success(res, {
    message: 'Destination deleted successfully',
  });
});
