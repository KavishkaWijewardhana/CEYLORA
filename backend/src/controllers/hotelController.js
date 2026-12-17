import mongoose from 'mongoose';
import Hotel from '../models/Hotel.js';
import Room from '../models/Room.js';
import Destination from '../models/Destination.js';
import Review from '../models/Review.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPaginationMeta, escapeRegex, parsePagination } from '../utils/pagination.js';
import { generateUniqueSlug } from '../utils/slugify.js';
import { logActivity } from '../services/authService.js';

/**
 * GET /api/hotels
 * Public listing of admin-approved, active hotels.
 */
export const getHotels = asyncHandler(async (req, res) => {
  const {
    search,
    destination,
    province,
    starCategory,
    minPrice,
    maxPrice,
    facilities,
    sort = 'rating',
  } = req.query;

  const { page, limit, skip } = parsePagination(req.query, 12);

  const matchStage = {
    approvalStatus: 'approved',
    isActive: true,
  };

  if (destination) {
    if (mongoose.Types.ObjectId.isValid(destination)) {
      matchStage.destination = new mongoose.Types.ObjectId(destination);
    } else {
      const destDoc = await Destination.findOne({ slug: destination.toLowerCase() }).select('_id').lean();
      if (!destDoc) {
        return ApiResponse.success(res, {
          message: 'Hotels retrieved successfully',
          data: { items: [] },
          pagination: buildPaginationMeta(page, limit, 0),
        });
      }
      matchStage.destination = destDoc._id;
    }
  } else if (province && province !== 'All') {
    const destIds = await Destination.find({ province }).distinct('_id');
    matchStage.destination = { $in: destIds };
  }

  if (starCategory) {
    const stars = Number.parseInt(starCategory, 10);
    if (stars >= 1 && stars <= 5) {
      matchStage.starCategory = { $gte: stars };
    }
  }

  if (facilities) {
    const facilityList = String(facilities)
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    if (facilityList.length > 0) {
      matchStage.facilities = { $all: facilityList };
    }
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    matchStage.$or = [{ name: regex }, { description: regex }, { address: regex }];
  }

  const priceFilter = {};
  if (minPrice !== undefined && minPrice !== '') {
    priceFilter.$gte = Number(minPrice);
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    priceFilter.$lte = Number(maxPrice);
  }
  const needsPreLookupPrice =
    Object.keys(priceFilter).length > 0 || sort === 'price_asc' || sort === 'price_desc';

  const sortStages = {
    rating: { averageRating: -1, reviewCount: -1 },
    price_asc: { startingPrice: 1, averageRating: -1 },
    price_desc: { startingPrice: -1, averageRating: -1 },
    stars_desc: { starCategory: -1, averageRating: -1 },
  };
  const sortStage = sortStages[sort] || sortStages.rating;

  const enrichStages = [
    {
      $lookup: {
        from: 'destinations',
        let: { destId: '$destination' },
        pipeline: [
          { $match: { $expr: { $eq: ['$_id', '$$destId'] } } },
          { $project: { name: 1, slug: 1, province: 1, district: 1 } },
        ],
        as: 'destinationInfo',
      },
    },
    { $unwind: { path: '$destinationInfo', preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: 'rooms',
        let: { hotelId: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$hotel', '$$hotelId'] }, isAvailable: true } },
          { $group: { _id: null, startingPrice: { $min: '$pricePerNight' }, maxGuests: { $max: '$maxGuests' } } },
        ],
        as: 'roomSummary',
      },
    },
    {
      $addFields: {
        startingPrice: { $ifNull: [{ $arrayElemAt: ['$roomSummary.startingPrice', 0] }, null] },
        destination: '$destinationInfo',
        images: { $slice: ['$images', 1] },
      },
    },
    { $project: { destinationInfo: 0, roomSummary: 0, rejectionReason: 0, approvedBy: 0, contactInfo: 0, cancellationPolicy: 0 } },
  ];

  // Fast path: paginate BEFORE $lookup when price filter/sort isn't requested
  const pipeline = needsPreLookupPrice
    ? [
        { $match: matchStage },
        ...enrichStages,
        ...(Object.keys(priceFilter).length > 0 ? [{ $match: { startingPrice: priceFilter } }] : []),
        { $sort: sortStage },
        {
          $facet: {
            items: [{ $skip: skip }, { $limit: limit }],
            totalCount: [{ $count: 'count' }],
          },
        },
      ]
    : [
        { $match: matchStage },
        { $sort: sortStage },
        {
          $facet: {
            items: [{ $skip: skip }, { $limit: limit }, ...enrichStages],
            totalCount: [{ $count: 'count' }],
          },
        },
      ];

  const [result] = await Hotel.aggregate(pipeline);
  const items = result?.items || [];
  const total = result?.totalCount?.[0]?.count || 0;

  return ApiResponse.success(res, {
    message: 'Hotels retrieved successfully',
    data: { items },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * GET /api/hotels/owner/my-hotel
 * Returns the authenticated hotel owner's hotel profile and rooms.
 */
export const getMyHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findOne({ owner: req.user._id })
    .populate('destination', 'name slug province district')
    .lean();

  if (!hotel) {
    return ApiResponse.success(res, {
      message: 'No hotel profile created yet',
      data: { hotel: null, rooms: [] },
    });
  }

  const rooms = await Room.find({ hotel: hotel._id }).sort({ createdAt: -1 }).lean();

  return ApiResponse.success(res, {
    message: 'Hotel profile retrieved successfully',
    data: { hotel, rooms },
  });
});

/**
 * POST /api/hotels
 * Creates a hotel profile for the authenticated hotel owner (always starts as pending approval).
 */
export const createHotel = asyncHandler(async (req, res) => {
  const existing = await Hotel.findOne({ owner: req.user._id }).select('_id').lean();
  if (existing) {
    throw new ApiError(409, 'You already have a registered hotel profile. Please edit your existing listing.');
  }

  const destination = await Destination.findById(req.body.destination).select('_id').lean();
  if (!destination) {
    throw new ApiError(404, 'Selected destination does not exist');
  }

  const slug = await generateUniqueSlug(Hotel, req.body.name);

  const hotel = await Hotel.create({
    owner: req.user._id,
    name: req.body.name,
    slug,
    description: req.body.description,
    address: req.body.address,
    destination: req.body.destination,
    coordinates: req.body.coordinates || { lat: 0, lng: 0 },
    images: req.body.images || [],
    facilities: req.body.facilities || [],
    starCategory: Number(req.body.starCategory),
    contactInfo: req.body.contactInfo || {},
    cancellationPolicy:
      req.body.cancellationPolicy || 'Free cancellation up to 48 hours before check-in.',
    approvalStatus: 'pending',
    isActive: true,
  });

  await logActivity({
    actor: req.user._id,
    action: 'HOTEL_SUBMITTED',
    entityType: 'Hotel',
    entityId: hotel._id,
    metadata: { name: hotel.name },
    req,
  });

  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Hotel submitted for administrator approval.',
    data: { hotel },
  });
});

/**
 * PUT /api/hotels/:id
 * Updates a hotel profile. Hotel owners can update only their own hotel;
 * resubmitting a rejected hotel resets approvalStatus back to 'pending'.
 */
export const updateHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) {
    throw new ApiError(404, 'Hotel not found');
  }

  const isOwner = String(hotel.owner) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You do not have permission to update this hotel');
  }

  if (req.body.destination) {
    const dest = await Destination.findById(req.body.destination).select('_id').lean();
    if (!dest) {
      throw new ApiError(404, 'Selected destination does not exist');
    }
    hotel.destination = req.body.destination;
  }

  const updatableFields = [
    'name',
    'description',
    'address',
    'coordinates',
    'images',
    'facilities',
    'starCategory',
    'contactInfo',
    'cancellationPolicy',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      hotel[field] = req.body[field];
    }
  });

  if (req.body.name) {
    hotel.slug = await generateUniqueSlug(Hotel, req.body.name, hotel._id);
  }

  if (isOwner && hotel.approvalStatus === 'rejected') {
    hotel.approvalStatus = 'pending';
    hotel.rejectionReason = '';
  }

  await hotel.save();

  return ApiResponse.success(res, {
    message:
      hotel.approvalStatus === 'pending'
        ? 'Hotel updated and queued for administrator review.'
        : 'Hotel profile updated successfully.',
    data: { hotel },
  });
});

/**
 * DELETE /api/hotels/:id
 * Deletes a hotel and its rooms (Admin only).
 */
export const deleteHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);
  if (!hotel) {
    throw new ApiError(404, 'Hotel not found');
  }

  await Room.deleteMany({ hotel: hotel._id });
  await hotel.deleteOne();

  await logActivity({
    actor: req.user._id,
    action: 'HOTEL_DELETED',
    entityType: 'Hotel',
    entityId: hotel._id,
    metadata: { name: hotel.name },
    req,
  });

  return ApiResponse.success(res, {
    message: 'Hotel deleted successfully',
  });
});

/**
 * GET /api/hotels/:id
 * Public hotel details (strictly requires approvalStatus === 'approved').
 */
export const getHotelById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id.toLowerCase() };

  const hotel = await Hotel.findOne({
    ...query,
    approvalStatus: 'approved',
    isActive: true,
  })
    .populate('destination', 'name slug province district coordinates')
    .populate('owner', 'fullName')
    .lean();

  if (!hotel) {
    throw new ApiError(404, 'Approved hotel not found');
  }

  const [rooms, reviews] = await Promise.all([
    Room.find({ hotel: hotel._id }).sort({ pricePerNight: 1 }).lean(),
    Review.find({
      targetType: 'Hotel',
      targetId: hotel._id,
      moderationStatus: 'published',
    })
      .populate('user', 'fullName avatar country')
      .sort({ createdAt: -1 })
      .limit(12)
      .lean(),
  ]);

  return ApiResponse.success(res, {
    message: 'Hotel details retrieved successfully',
    data: {
      hotel,
      rooms,
      reviews,
    },
  });
});
