import mongoose from 'mongoose';

export const SRI_LANKA_PROVINCES = [
  'Central',
  'Southern',
  'Western',
  'Eastern',
  'Northern',
  'North Central',
  'Uva',
  'Sabaragamuwa',
  'North Western',
];

export const DESTINATION_CATEGORIES = [
  'Cultural',
  'Beach',
  'Hill Country',
  'Wildlife',
  'Adventure',
  'Heritage',
  'Wellness',
];

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
  },
  { _id: false }
);

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination name is required'],
      unique: true,
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    province: {
      type: String,
      required: [true, 'Province is required'],
      enum: SRI_LANKA_PROVINCES,
      index: true,
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: DESTINATION_CATEGORIES,
      index: true,
    },
    shortSummary: {
      type: String,
      required: [true, 'Short summary is required'],
      trim: true,
      maxlength: [280, 'Short summary cannot exceed 280 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    mainImage: {
      type: imageSchema,
      required: [true, 'Main image is required'],
    },
    gallery: {
      type: [imageSchema],
      default: [],
    },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    attractions: {
      type: [String],
      default: [],
    },
    activities: {
      type: [String],
      default: [],
      index: true,
    },
    bestTimeToVisit: {
      type: String,
      required: [true, 'Best time to visit is required'],
      trim: true,
    },
    estimatedExpense: {
      budget: { type: String, default: '$35 - $60 / day' },
      midRange: { type: String, default: '$80 - $160 / day' },
      luxury: { type: String, default: '$220+ / day' },
    },
    travelTips: {
      type: [String],
      default: [],
    },
    nearbyDestinations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Destination',
      },
    ],
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

destinationSchema.index({ isFeatured: 1, averageRating: -1, reviewCount: -1 });
destinationSchema.index({ province: 1, category: 1, averageRating: -1 });
destinationSchema.index({ averageRating: -1, reviewCount: -1, name: 1 });
destinationSchema.index({
  name: 'text',
  shortSummary: 'text',
  description: 'text',
  district: 'text',
  activities: 'text',
});

const Destination = mongoose.model('Destination', destinationSchema);
export default Destination;
