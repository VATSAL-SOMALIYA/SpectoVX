import mongoose from 'mongoose';

const systemEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['gateway', 'api', 'database', 'auth', 'server', 'transaction', 'incident'],
      required: true,
    },
    severity: {
      type: String,
      enum: ['critical', 'warning', 'info', 'success'],
      required: true,
      index: true,
    },
    source: { type: String, required: true },
    relatedTransactionId: { type: String, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    acknowledged: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

export const SystemEvent = mongoose.model('SystemEvent', systemEventSchema);
