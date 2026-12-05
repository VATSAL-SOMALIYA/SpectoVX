import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    sessionId: { type: String, default: 'default-demo-user', index: true },
    intent: { type: String, required: true },
    prompt: { type: String, default: '' },
    ratingType: {
      type: String,
      enum: ['useful', 'more_details', 'simpler', 'not_wanted'],
      required: true,
    },
    appliedAdjustments: { type: mongoose.Schema.Types.Mixed, default: {} },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const Feedback = mongoose.model('Feedback', feedbackSchema);
