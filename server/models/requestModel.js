import mongoose from 'mongoose';

const requestSchema = mongoose.Schema(
  {
    // User who sent the request
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // User who received the request
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // The skill listing this request is for
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill',
      required: true,
    },
    // Message sent with the request
    message: {
      type: String,
      required: true,
    },
    // Status of the request: pending, approved, declined
    status: {
      type: String,
      enum: ['pending', 'approved', 'declined'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

// Create a compound index to ensure a user doesn't send multiple requests for the same skill
requestSchema.index({ senderId: 1, skillId: 1 }, { unique: true });

const Request = mongoose.model('Request', requestSchema);

export default Request; 