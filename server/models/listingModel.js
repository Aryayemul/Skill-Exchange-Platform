import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    offer: {
      type: String,
      required: [true, 'Please specify what skill you are offering'],
      trim: true
    },
    seek: {
      type: String,
      required: [true, 'Please specify what skill you are seeking'],
      trim: true
    },
    proficiency: {
      type: String,
      required: true,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate'
    },
    description: {
      type: String,
      required: [true, 'Please provide a description of your listing'],
      trim: true
    },
    status: {
      type: String,
      enum: ['available', 'pending', 'completed'],
      default: 'available'
    }
  },
  {
    timestamps: true
  }
);

const Listing = mongoose.model('Listing', listingSchema);

export default Listing; 