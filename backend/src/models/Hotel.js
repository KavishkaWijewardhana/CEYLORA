import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
  },
  { _id: false }
);

const hotelSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Hotel name is required'],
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
    description: {
      type: String,
      required: [true, 'Hotel description is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Hotel address is required'],
      trim: true,
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: [true, 'Destination is required'],
      index: true,
    },
    coordinates: {
      lat: { type: Number, default: 0 },
      lng: { type: Number, default: 0 },
    },
    images: {
      type: [imageSchema],
      default: [],
    },
    facilities: {
      type: [String],
      default: [],
      index: true,
    },
    starCategory: {
      type: Number,
      required: true,
      min: [1, 'Star category must be between 1 and 5'],
      max: [5, 'Star category must be between 1 and 5'],
      index: true,
    },
    contactInfo: {
      phone: { type: String, trim: true, default: '' },
      email: { type: String, trim: true, default: '' },
      website: { type: String, trim: true, default: '' },
    },
    cancellationPolicy: {
      type: String,
      default: 'Free cancellation up to 48 hours before check-in.',
      trim: true,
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
    isActive: {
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

hotelSchema.index({ approvalStatus: 1, isActive: 1, averageRating: -1, starCategory: -1 });
hotelSchema.index({ destination: 1, approvalStatus: 1, isActive: 1, averageRating: -1 });
hotelSchema.index({ name: 'text', description: 'text', address: 'text' });

const Hotel = mongoose.model('Hotel', hotelSchema);
export default Hotel;
