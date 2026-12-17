import Destination from '../models/Destination.js';
import Hotel from '../models/Hotel.js';
import Room from '../models/Room.js';
import TourGuide from '../models/TourGuide.js';
import Review from '../models/Review.js';
import ContactMessage from '../models/ContactMessage.js';
import NewsletterSubscriber from '../models/NewsletterSubscriber.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * GET /api/public/home
 * Returns curated MongoDB data for the Ceylon Escape homepage:
 * featured destinations, regional stats, recommended approved hotels,
 * top-rated approved tour guides, and published traveler testimonials.
 */
export const getHomeData = asyncHandler(async (_req, res) => {
  const [
    featuredDestinations,
    provinceStats,
    recommendedHotelsRaw,
    topGuides,
    testimonials,
    totalDestinations,
    totalApprovedHotels,
    totalApprovedGuides,
  ] = await Promise.all([
    Destination.find({ isFeatured: true })
      .select('name slug province district category shortSummary mainImage averageRating reviewCount isFeatured')
      .sort({ averageRating: -1, reviewCount: -1 })
      .limit(6)
      .lean(),
    Destination.aggregate([
      {
        $group: {
          _id: '$province',
          count: { $sum: 1 },
          sampleImage: { $first: '$mainImage.url' },
          highlights: { $push: '$name' },
        },
      },
      { $sort: { count: -1, _id: 1 } },
    ]),
    Hotel.find({ approvalStatus: 'approved', isActive: true })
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
      .populate('destination', 'name slug province')
      .sort({ averageRating: -1, starCategory: -1 })
      .limit(4)
      .lean(),
    TourGuide.find({ approvalStatus: 'approved', isAvailable: true })
      .select('fullName slug profileImage bio experienceYears languages tourCategories pricing averageRating reviewCount areasCovered')
      .populate('areasCovered', 'name slug province')
      .sort({ averageRating: -1, experienceYears: -1 })
      .limit(4)
      .lean(),
    Review.find({ moderationStatus: 'published', rating: { $gte: 4 } })
      .select('rating comment targetType user createdAt')
      .populate('user', 'fullName avatar country')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
    Destination.estimatedDocumentCount(),
    Hotel.countDocuments({ approvalStatus: 'approved', isActive: true }),
    TourGuide.countDocuments({ approvalStatus: 'approved', isAvailable: true }),
  ]);

  const hotelIds = recommendedHotelsRaw.map((h) => h._id);
  const minPrices = hotelIds.length
    ? await Room.aggregate([
        { $match: { hotel: { $in: hotelIds }, isAvailable: true } },
        { $group: { _id: '$hotel', startingPrice: { $min: '$pricePerNight' } } },
      ])
    : [];
  const priceMap = new Map(minPrices.map((p) => [String(p._id), p.startingPrice]));

  const recommendedHotels = recommendedHotelsRaw.map((hotel) => ({
    ...hotel,
    startingPrice: priceMap.get(String(hotel._id)) ?? null,
  }));

  return ApiResponse.success(res, {
    message: 'Homepage data retrieved successfully',
    data: {
      stats: {
        destinations: totalDestinations,
        hotels: totalApprovedHotels,
        guides: totalApprovedGuides,
      },
      featuredDestinations,
      regions: provinceStats.map((r) => ({
        province: r._id,
        count: r.count,
        sampleImage: r.sampleImage,
        highlights: r.highlights.slice(0, 3),
      })),
      recommendedHotels,
      topGuides,
      testimonials,
    },
  });
});

/**
 * POST /api/contact
 * Stores a public contact inquiry in MongoDB.
 */
export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  const entry = await ContactMessage.create({
    name,
    email,
    subject,
    message,
  });

  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Thank you for contacting Ceylon Escape. Our travel desk will respond shortly.',
    data: {
      id: entry._id,
      status: entry.status,
      createdAt: entry.createdAt,
    },
  });
});

/**
 * POST /api/newsletter
 * Subscribes an email address to the Ceylon Escape travel inspiration newsletter.
 */
export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const existing = await NewsletterSubscriber.findOne({ email: normalizedEmail });
  if (existing) {
    if (!existing.isActive) {
      existing.isActive = true;
      await existing.save();
    }
    return ApiResponse.success(res, {
      statusCode: 200,
      message: 'You are subscribed to Ceylon Escape travel updates.',
      data: { email: existing.email },
    });
  }

  const subscriber = await NewsletterSubscriber.create({ email: normalizedEmail });

  return ApiResponse.success(res, {
    statusCode: 201,
    message: 'Welcome aboard! You are now subscribed to Ceylon Escape travel inspiration.',
    data: { email: subscriber.email },
  });
});
