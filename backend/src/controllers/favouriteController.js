import Favourite from '../models/Favourite.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * POST /api/favourites
 * Toggles a Destination, Hotel, or TourGuide in the user's saved favourites.
 */
export const toggleFavourite = asyncHandler(async (req, res) => {
  const { targetType, targetId } = req.body;

  const existing = await Favourite.findOne({
    user: req.user._id,
    targetType,
    targetId,
  });

  if (existing) {
    await existing.deleteOne();
    return ApiResponse.success(res, {
      message: 'Removed from your saved favourites',
      data: { saved: false, favouriteId: null },
    });
  }

  const favourite = await Favourite.create({
    user: req.user._id,
    targetType,
    targetId,
  });

  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Added to your saved favourites',
    data: { saved: true, favouriteId: favourite._id },
  });
});

/**
 * GET /api/favourites
 * Lists all saved favourites for the authenticated user with target summary populated.
 */
export const getMyFavourites = asyncHandler(async (req, res) => {
  const favourites = await Favourite.find({ user: req.user._id })
    .populate({
      path: 'targetId',
      select: 'name fullName slug province district category mainImage images profileImage starCategory averageRating reviewCount pricing',
    })
    .sort({ createdAt: -1 })
    .lean();

  const items = favourites.filter((fav) => Boolean(fav.targetId));

  return ApiResponse.success(res, {
    message: 'Favourites retrieved successfully',
    data: { items },
  });
});

/**
 * DELETE /api/favourites/:id
 * Removes a saved favourite by Favourite _id or targetId.
 */
export const removeFavourite = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deleted = await Favourite.findOneAndDelete({
    user: req.user._id,
    $or: [{ _id: id }, { targetId: id }],
  });

  if (!deleted) {
    throw new ApiError(404, 'Saved favourite not found');
  }

  return ApiResponse.success(res, {
    message: 'Removed from favourites',
  });
});
