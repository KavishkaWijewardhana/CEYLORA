import crypto from 'node:crypto';
import mongoose from 'mongoose';
import HotelBooking from '../models/HotelBooking.js';
import Room from '../models/Room.js';
import ApiError from '../utils/ApiError.js';

// Per-room in-process mutex as a fallback lock when running on standalone MongoDB without replica sets
const roomLocks = new Map();

const acquireRoomLock = async (roomId, task) => {
  const key = String(roomId);
  const previous = roomLocks.get(key) || Promise.resolve();
  let release;
  const current = new Promise((resolve) => {
    release = resolve;
  });
  roomLocks.set(key, previous.then(() => current));

  await previous;
  try {
    return await task();
  } finally {
    release();
    if (roomLocks.get(key) === current) {
      roomLocks.delete(key);
    }
  }
};

export const generateBookingCode = (prefix = 'CEH') => {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  const stamp = Date.now().toString().slice(-4);
  return `${prefix}-${stamp}${rand}`;
};

export const normalizeDateRange = (checkInInput, checkOutInput) => {
  const checkIn = new Date(checkInInput);
  const checkOut = new Date(checkOutInput);

  if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
    throw new ApiError(400, 'Invalid check-in or check-out date');
  }

  // Normalize to UTC midnight for consistent date-night calculations
  const start = new Date(Date.UTC(checkIn.getUTCFullYear(), checkIn.getUTCMonth(), checkIn.getUTCDate()));
  const end = new Date(Date.UTC(checkOut.getUTCFullYear(), checkOut.getUTCMonth(), checkOut.getUTCDate()));

  const todayNow = new Date();
  const todayUtc = new Date(Date.UTC(todayNow.getUTCFullYear(), todayNow.getUTCMonth(), todayNow.getUTCDate()));

  if (start < todayUtc) {
    throw new ApiError(400, 'Check-in date cannot be in the past');
  }

  const diffMs = end.getTime() - start.getTime();
  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
  if (nights < 1) {
    throw new ApiError(400, 'Check-out date must be at least 1 night after check-in');
  }

  return { checkIn: start, checkOut: end, nights };
};

/**
 * Computes available room count for a given room and date window.
 */
export const getAvailableRoomsCount = async ({ roomId, checkIn, checkOut, session = null }) => {
  const room = await Room.findById(roomId).session(session);
  if (!room) {
    throw new ApiError(404, 'Selected room type not found');
  }
  if (!room.isAvailable) {
    return { room, bookedCount: room.totalRooms, availableCount: 0 };
  }

  const overlapping = await HotelBooking.aggregate([
    {
      $match: {
        room: new mongoose.Types.ObjectId(roomId),
        status: { $in: ['pending', 'confirmed'] },
        checkInDate: { $lt: checkOut },
        checkOutDate: { $gt: checkIn },
      },
    },
    {
      $group: {
        _id: null,
        totalBooked: { $sum: '$roomsBooked' },
      },
    },
  ]).session(session);

  const bookedCount = overlapping[0]?.totalBooked || 0;
  const availableCount = Math.max(0, room.totalRooms - bookedCount);

  return { room, bookedCount, availableCount };
};

/**
 * Executes a room reservation atomically. Uses MongoDB multi-document transactions when
 * running on a replica set / MongoDB Atlas, and safely falls back to a serialized room lock
 * on standalone development MongoDB servers.
 */
export const executeAtomicRoomReservation = async (roomId, work) => {
  return acquireRoomLock(roomId, async () => {
    const session = await mongoose.startSession();
    try {
      let result;
      await session.withTransaction(async () => {
        result = await work(session);
      });
      return result;
    } catch (error) {
      const isStandaloneTxnError =
        error.code === 20 ||
        String(error.message || '').includes('Transaction numbers are only allowed on a replica set');
      if (isStandaloneTxnError) {
        return work(null);
      }
      throw error;
    } finally {
      await session.endSession();
    }
  });
};
