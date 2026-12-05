import mongoose from 'mongoose';

const userPreferenceSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true, default: 'default-demo-user' },
    preferredDensity: {
      type: String,
      enum: ['comfortable', 'compact', 'detailed'],
      default: 'comfortable',
    },
    componentBoosts: {
      type: Map,
      of: Number,
      default: () => new Map(),
    },
    interactionCounts: {
      type: Map,
      of: Number,
      default: () => new Map(),
    },
    totalAdaptations: { type: Number, default: 0 },
    positiveFeedbackCount: { type: Number, default: 0 },
    detailPreferenceScore: { type: Number, default: 0 },
    lastAdaptedIntent: { type: String, default: null },
  },
  { timestamps: true }
);

export const UserPreference = mongoose.model('UserPreference', userPreferenceSchema);
