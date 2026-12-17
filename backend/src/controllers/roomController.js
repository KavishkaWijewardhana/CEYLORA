import Hotel from '../models/Hotel.js';
import Room from '../models/Room.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * GET /api/rooms/my-rooms
 * Lists all rooms belonging to the authenticated hotel owner's property.
 */
export const getMyRooms = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findOne({ owner: req.user._id }).select('_id name approvalStatus').lean();
  if (!hotel) {
    return ApiResponse.success(res, {
      message: 'Create your hotel profile before adding rooms',
      data: { hotel: null, rooms: [] },
    });
  }

  const rooms = await Room.find({ hotel: hotel._id }).sort({ createdAt: -1 }).lean();
  return ApiResponse.success(res, {
    message: 'Rooms retrieved successfully',
    data: { hotel, rooms },
  });
});

/**
 * POST /api/rooms
 * Adds a room type to the authenticated owner's hotel.
 */
export const createRoom = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findOne({ owner: req.user._id }).select('_id').lean();
  if (!hotel) {
    throw new ApiError(400, 'Please create your hotel profile before adding room types.');
  }

  const room = await Room.create({
    hotel: hotel._id,
    roomType: req.body.roomType,
    description: req.body.description || '',
    pricePerNight: Number(req.body.pricePerNight),
    maxGuests: Number(req.body.maxGuests),
    totalRooms: Number(req.body.totalRooms),
    amenities: req.body.amenities || [],
    images: req.body.images || [],
    isAvailable: req.body.isAvailable !== undefined ? Boolean(req.body.isAvailable) : true,
  });

  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Room type added successfully',
    data: { room },
  });
});

/**
 * PUT /api/rooms/:id
 * Updates a room type owned by the authenticated hotel partner.
 */
export const updateRoom = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findOne({ owner: req.user._id }).select('_id').lean();
  if (!hotel) {
    throw new ApiError(404, 'Hotel profile not found');
  }

  const room = await Room.findOne({ _id: req.params.id, hotel: hotel._id });
  if (!room) {
    throw new ApiError(404, 'Room not found for your hotel');
  }

  const fields = ['roomType', 'description', 'pricePerNight', 'maxGuests', 'totalRooms', 'amenities', 'images', 'isAvailable'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      room[field] = req.body[field];
    }
  });

  await room.save();

  return ApiResponse.success(res, {
    message: 'Room updated successfully',
    data: { room },
  });
});

/**
 * DELETE /api/rooms/:id
 * Deletes a room type owned by the authenticated hotel partner.
 */
export const deleteRoom = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findOne({ owner: req.user._id }).select('_id').lean();
  if (!hotel) {
    throw new ApiError(404, 'Hotel profile not found');
  }

  const room = await Room.findOneAndDelete({ _id: req.params.id, hotel: hotel._id });
  if (!room) {
    throw new ApiError(404, 'Room not found for your hotel');
  }

  return ApiResponse.success(res, {
    message: 'Room deleted successfully',
  });
});
