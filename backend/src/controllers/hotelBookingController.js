import Hotel from '../models/Hotel.js';
import Room from '../models/Room.js';
import HotelBooking from '../models/HotelBooking.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import {
  executeAtomicRoomReservation,
  generateBookingCode,
  getAvailableRoomsCount,
  normalizeDateRange,
} from '../services/bookingService.js';
import { logActivity } from '../services/authService.js';
import { createNotification } from '../services/notificationService.js';

/**
 * GET /api/hotel-bookings/availability
 * Public availability check for a hotel's rooms across check-in and check-out dates.
 */
export const checkHotelAvailability = asyncHandler(async (req, res) => {
  const { hotelId, checkInDate, checkOutDate } = req.query;
  if (!hotelId || !checkInDate || !checkOutDate) {
    throw new ApiError(400, 'hotelId, checkInDate, and checkOutDate are required');
  }

  const { checkIn, checkOut, nights } = normalizeDateRange(checkInDate, checkOutDate);
  const rooms = await Room.find({ hotel: hotelId }).lean();

  const availability = await Promise.all(
    rooms.map(async (room) => {
      const { availableCount } = await getAvailableRoomsCount({
        roomId: room._id,
        checkIn,
        checkOut,
      });
      return {
        roomId: room._id,
        roomType: room.roomType,
        pricePerNight: room.pricePerNight,
        maxGuests: room.maxGuests,
        totalRooms: room.totalRooms,
        availableRooms: availableCount,
        estimatedTotal: availableCount > 0 ? room.pricePerNight * nights : null,
      };
    })
  );

  return ApiResponse.success(res, {
    message: 'Room availability retrieved',
    data: { nights, availability },
  });
});

/**
 * POST /api/hotel-bookings
 * Creates a hotel booking using atomic/transactional room inventory verification.
 * paymentStatus remains 'unpaid' unless confirmed by an external payment provider.
 */
export const createHotelBooking = asyncHandler(async (req, res) => {
  const { hotelId, roomId, checkInDate, checkOutDate, guests, roomsBooked, specialRequests } =
    req.body;

  const { checkIn, checkOut, nights } = normalizeDateRange(checkInDate, checkOutDate);

  const hotel = await Hotel.findOne({
    _id: hotelId,
    approvalStatus: 'approved',
    isActive: true,
  }).lean();

  if (!hotel) {
    throw new ApiError(404, 'Approved hotel not found');
  }

  const booking = await executeAtomicRoomReservation(roomId, async (session) => {
    const { room, availableCount } = await getAvailableRoomsCount({
      roomId,
      checkIn,
      checkOut,
      session,
    });

    if (String(room.hotel) !== String(hotel._id)) {
      throw new ApiError(400, 'Selected room does not belong to this hotel');
    }

    if (!room.isAvailable) {
      throw new ApiError(400, 'This room type is currently unavailable');
    }

    if (Number(guests) > room.maxGuests * Number(roomsBooked)) {
      throw new ApiError(
        400,
        `Selected rooms accommodate up to ${room.maxGuests * Number(roomsBooked)} guests. Increase room quantity.`
      );
    }

    if (availableCount < Number(roomsBooked)) {
      throw new ApiError(
        409,
        availableCount === 0
          ? 'No rooms of this type remain available for your selected dates.'
          : `Only ${availableCount} room(s) available for your selected dates.`
      );
    }

    const totalPrice = Number((room.pricePerNight * nights * Number(roomsBooked)).toFixed(2));

    const [created] = await HotelBooking.create(
      [
        {
          bookingCode: generateBookingCode('CEH'),
          tourist: req.user._id,
          hotel: hotel._id,
          room: room._id,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          nights,
          guests: Number(guests),
          roomsBooked: Number(roomsBooked),
          totalPrice,
          specialRequests: specialRequests || '',
          status: 'pending',
          paymentStatus: 'unpaid',
        },
      ],
      session ? { session } : undefined
    );

    return created;
  });

  await Promise.all([
    logActivity({
      actor: req.user._id,
      action: 'HOTEL_BOOKING_CREATED',
      entityType: 'HotelBooking',
      entityId: booking._id,
      metadata: { bookingCode: booking.bookingCode, totalPrice: booking.totalPrice },
      req,
    }),
    createNotification({
      recipient: hotel.owner,
      type: 'booking',
      title: 'New Hotel Booking Request',
      message: `${req.user.fullName} requested ${roomsBooked} room(s) for ${nights} night(s) at ${hotel.name}.`,
      link: '/hotel/bookings',
    }),
  ]);

  const populated = await HotelBooking.findById(booking._id)
    .populate('hotel', 'name slug address images')
    .populate('room', 'roomType pricePerNight')
    .lean();

  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Booking request submitted. Awaiting hotel confirmation.',
    data: { booking: populated },
  });
});

/**
 * GET /api/hotel-bookings/my-bookings
 * Lists hotel bookings for the authenticated tourist.
 */
export const getMyHotelBookings = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query, 12);
  const filter = { tourist: req.user._id };

  const [items, total] = await Promise.all([
    HotelBooking.find(filter)
      .populate({
        path: 'hotel',
        select: 'name slug address images destination',
        populate: { path: 'destination', select: 'name province' },
      })
      .populate('room', 'roomType pricePerNight')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    HotelBooking.countDocuments(filter),
  ]);

  return ApiResponse.success(res, {
    message: 'Your hotel bookings retrieved',
    data: { items },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * GET /api/hotel-bookings/hotel-owner
 * Lists incoming & confirmed reservations for the authenticated hotel owner's property.
 */
export const getOwnerHotelBookings = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findOne({ owner: req.user._id }).select('_id name').lean();
  if (!hotel) {
    return ApiResponse.success(res, {
      message: 'No hotel profile found',
      data: { items: [] },
      pagination: buildPaginationMeta(1, 12, 0),
    });
  }

  const { status } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 15);
  const filter = { hotel: hotel._id };
  if (status && ['pending', 'confirmed', 'rejected', 'cancelled', 'completed'].includes(status)) {
    filter.status = status;
  }

  const [items, total] = await Promise.all([
    HotelBooking.find(filter)
      .populate('tourist', 'fullName email phone country')
      .populate('room', 'roomType pricePerNight')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    HotelBooking.countDocuments(filter),
  ]);

  return ApiResponse.success(res, {
    message: 'Hotel reservations retrieved',
    data: { items },
    pagination: buildPaginationMeta(page, limit, total),
  });
});

/**
 * GET /api/hotel-bookings/:id
 * Returns a single hotel booking for the owning tourist, hotel owner, or admin.
 */
export const getHotelBookingById = asyncHandler(async (req, res) => {
  const booking = await HotelBooking.findById(req.params.id)
    .populate('tourist', 'fullName email phone')
    .populate('hotel', 'name slug owner address')
    .populate('room', 'roomType pricePerNight')
    .lean();

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  const isTourist = String(booking.tourist?._id) === String(req.user._id);
  const isOwner = String(booking.hotel?.owner) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';

  if (!isTourist && !isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to view this booking');
  }

  return ApiResponse.success(res, {
    message: 'Booking retrieved',
    data: { booking },
  });
});

/**
 * PATCH /api/hotel-bookings/:id/status
 * Hotel owner or admin transitions a booking to confirmed, rejected, or completed.
 */
export const updateHotelBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const booking = await HotelBooking.findById(req.params.id).populate('hotel', 'name owner');

  if (!booking) {
    throw new ApiError(404, 'Hotel booking not found');
  }

  const isOwner = String(booking.hotel?.owner) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You do not have permission to update this reservation');
  }

  if (booking.status === 'cancelled' || booking.status === 'rejected') {
    throw new ApiError(400, `Cannot change status of an already ${booking.status} booking`);
  }

  if (status === 'completed' && booking.status !== 'confirmed') {
    throw new ApiError(400, 'Only confirmed bookings can be marked as completed');
  }

  booking.status = status;
  booking.statusUpdatedAt = new Date();
  await booking.save();

  await Promise.all([
    logActivity({
      actor: req.user._id,
      action: `HOTEL_BOOKING_${status.toUpperCase()}`,
      entityType: 'HotelBooking',
      entityId: booking._id,
      metadata: { bookingCode: booking.bookingCode },
      req,
    }),
    createNotification({
      recipient: booking.tourist,
      type: 'booking',
      title: `Hotel Booking ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your booking ${booking.bookingCode} at ${booking.hotel?.name} is now ${status}.`,
      link: '/tourist/bookings',
    }),
  ]);

  return ApiResponse.success(res, {
    message: `Booking marked as ${status}`,
    data: { booking },
  });
});

/**
 * PATCH /api/hotel-bookings/:id/cancel
 * Tourist or admin cancels a pending or confirmed hotel booking.
 */
export const cancelHotelBooking = asyncHandler(async (req, res) => {
  const booking = await HotelBooking.findById(req.params.id).populate('hotel', 'name owner');
  if (!booking) {
    throw new ApiError(404, 'Hotel booking not found');
  }

  const isTourist = String(booking.tourist) === String(req.user._id);
  if (!isTourist && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only cancel your own reservations');
  }

  if (!['pending', 'confirmed'].includes(booking.status)) {
    throw new ApiError(400, `Cannot cancel a booking with status "${booking.status}"`);
  }

  booking.status = 'cancelled';
  booking.cancellationReason = req.body.cancellationReason || 'Cancelled by guest';
  booking.statusUpdatedAt = new Date();
  await booking.save();

  await createNotification({
    recipient: booking.hotel?.owner,
    type: 'booking',
    title: 'Hotel Booking Cancelled',
    message: `Booking ${booking.bookingCode} at ${booking.hotel?.name} has been cancelled.`,
    link: '/hotel/bookings',
  });

  return ApiResponse.success(res, {
    message: 'Hotel booking cancelled',
    data: { booking },
  });
});
