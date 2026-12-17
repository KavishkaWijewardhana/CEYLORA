import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadBufferToCloudinary } from '../middleware/uploadMiddleware.js';

const ALLOWED_FOLDERS = new Set(['hotels', 'guides', 'destinations', 'reviews', 'avatars']);

const resolveFolder = (folderInput) => {
  const safe = ALLOWED_FOLDERS.has(folderInput) ? folderInput : 'general';
  return `ceylon-escape/${safe}`;
};

/**
 * POST /api/uploads/image
 * Uploads a single image file to Cloudinary.
 */
export const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please attach an image file');
  }

  const folder = resolveFolder(req.body.folder);
  const uploaded = await uploadBufferToCloudinary(req.file.buffer, folder);

  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Image uploaded successfully',
    data: uploaded,
  });
});

/**
 * POST /api/uploads/images
 * Uploads up to 6 images to Cloudinary.
 */
export const uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, 'Please attach at least one image file');
  }

  const folder = resolveFolder(req.body.folder);
  const results = await Promise.all(
    req.files.map((file) => uploadBufferToCloudinary(file.buffer, folder))
  );

  return ApiResponse.success(res, {
    statusCode: 201,
    message: `${results.length} image(s) uploaded successfully`,
    data: { images: results },
  });
});
