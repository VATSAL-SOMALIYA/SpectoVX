import mongoose from 'mongoose';

const interactionHistorySchema = new mongoose.Schema(
  {
    sessionId: { type: String, default: 'default-demo-user', index: true },
    prompt: { type: String, required: true },
    detectedIntent: { type: String, required: true },
    intentLabel: { type: String, required: true },
    engineSource: {
      type: String,
      enum: ['gemini', 'openai', 'rule-based'],
      default: 'rule-based',
    },
    priority: { type: String, default: 'medium' },
    layout: { type: String, default: 'default' },
    visibleSections: [{ type: String }],
    navigation: [{ type: String }],
    screenContext: {
      device: { type: String, default: 'desktop' },
      viewportWidth: { type: Number, default: 1440 },
      density: { type: String, default: 'comfortable' },
    },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const InteractionHistory = mongoose.model('InteractionHistory', interactionHistorySchema);
