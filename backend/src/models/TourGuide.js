import mongoose from 'mongoose';

const tourGuideSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    fullName: {
      type: String,
      required: [true, 'Guide full name is required'],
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
    profileImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    bio: {
      type: String,
      required: [true, 'Biography is required'],
      trim: true,
    },
    experienceYears: {
      type: Number,
      required: [true, 'Experience years is required'],
      min: [0, 'Experience cannot be negative'],
      index: true,
    },
    languages: {
      type: [String],
      required: [true, 'At least one language is required'],
      index: true,
    },
    certifications: {
      type: [String],
      default: [],
    },
    areasCovered: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Destination',
        index: true,
      },
    ],
    tourCategories: {
      type: [String],
      default: [],
      index: true,
    },
    services: {
      type: [String],
      default: [],
    },
    pricing: {
      dailyRate: { type: Number, required: true, min: 0 },
      hourlyRate: { type: Number, required: true, min: 0 },
      currency: { type: String, default: 'USD' },
    },
    unavailableDates: {
      type: [Date],
      default: [],
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    rejectionReason: {
      type: String,
      default: '',
      trim: true,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: Date,
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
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
  },
  {
    timestamps: true,
  }
);

tourGuideSchema.index({ approvalStatus: 1, isAvailable: 1, averageRating: -1, experienceYears: -1 });
tourGuideSchema.index({ areasCovered: 1, approvalStatus: 1, isAvailable: 1, averageRating: -1 });
tourGuideSchema.index({ fullName: 'text', bio: 'text', tourCategories: 'text' });

const TourGuide = mongoose.model('TourGuide', tourGuideSchema);
export default TourGuide;
