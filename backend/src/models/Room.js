import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hotel',
      required: true,
      index: true,
    },
    roomType: {
      type: String,
      required: [true, 'Room type is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    pricePerNight: {
      type: Number,
      required: [true, 'Price per night is required'],
      min: [0, 'Price cannot be negative'],
      index: true,
    },
    maxGuests: {
      type: Number,
      required: [true, 'Max guests is required'],
      min: [1, 'At least 1 guest must be allowed'],
    },
    totalRooms: {
      type: Number,
      required: [true, 'Total rooms count is required'],
      min: [1, 'At least 1 room must exist'],
    },
    amenities: {
      type: [String],
      default: [],
    },
    images: {
      type: [
        {
          url: { type: String, required: true },
          publicId: { type: String, default: '' },
        },
      ],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

roomSchema.index({ hotel: 1, isAvailable: 1, pricePerNight: 1 });

const Room = mongoose.model('Room', roomSchema);
export default Room;
