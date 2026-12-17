import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Destination from '../models/Destination.js';
import Hotel from '../models/Hotel.js';
import TourGuide from '../models/TourGuide.js';

const TARGET_MODEL_MAP = {
  Destination,
  Hotel,
  TourGuide,
};

/**
 * Recalculates and persists averageRating and reviewCount from published reviews.
 */
export const recalculateTargetRating = async (targetType, targetId) => {
  const Model = TARGET_MODEL_MAP[targetType];
  if (!Model) return;

  const stats = await Review.aggregate([
    {
      $match: {
        targetType,
        targetId: new mongoose.Types.ObjectId(targetId),
        moderationStatus: 'published',
      },
    },
    {
      $group: {
        _id: null,
        avg: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  const averageRating = stats[0] ? Number(stats[0].avg.toFixed(1)) : 0;
  const reviewCount = stats[0]?.count || 0;

  await Model.findByIdAndUpdate(targetId, { averageRating, reviewCount });
};
