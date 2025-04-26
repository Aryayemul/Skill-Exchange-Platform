import mongoose from 'mongoose';

const skillSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // User info fields for direct access without joins
    userName: {
      type: String,
      required: true,
    },
    userLocation: {
      type: String,
      default: 'Unknown Location',
    },
    userRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    userAvailability: {
      type: String,
      enum: ['Weekdays', 'Weekends', 'Evenings', 'Mornings', 'Flexible'],
      default: 'Flexible',
    },
    // Skill specific fields
    offer: {
      type: String,
      required: true,
    },
    seek: {
      type: String,
      required: true,
    },
    proficiency: {
      type: String,
      required: true,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Beginner',
    },
    category: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    availability: {
      type: String,
      enum: ['Weekdays', 'Weekends', 'Evenings', 'Mornings', 'Flexible'],
      default: 'Flexible',
    },
    status: {
      type: String,
      enum: ['available', 'unavailable', 'pending', 'completed'],
      default: 'available',
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    requests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Request',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Index for searching
skillSchema.index({ offer: 'text', seek: 'text', description: 'text', category: 'text' });

const Skill = mongoose.model('Skill', skillSchema);

export default Skill; 