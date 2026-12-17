import mongoose from 'mongoose';

const guideBookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    tourist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    guide: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TourGuide',
      required: true,
      index: true,
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true,
    },
    tourDate: {
      type: Date,
      required: true,
      index: true,
    },
    durationType: {
      type: String,
      enum: ['hourly', 'daily', 'multi_day'],
      default: 'daily',
    },
    durationValue: {
      type: Number,
      required: true,
      min: 1,
    },
    numberOfTourists: {
      type: Number,
      required: true,
      min: 1,
    },
    tourPackage: {
      type: String,
      required: true,
      trim: true,
    },
    specialRequirements: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled', 'completed'],
      default: 'pending',
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'pending_gateway', 'paid', 'refunded'],
      default: 'unpaid',
    },
    statusUpdatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

guideBookingSchema.index({ tourist: 1, createdAt: -1 });
guideBookingSchema.index({ guide: 1, status: 1, tourDate: 1 });

const GuideBooking = mongoose.model('GuideBooking', guideBookingSchema);
export default GuideBooking;
