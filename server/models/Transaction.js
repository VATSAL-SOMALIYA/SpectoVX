import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    transactionId: { type: String, required: true, unique: true, index: true },
    customerId: { type: String, required: true, index: true },
    customerName: { type: String, default: 'Enterprise Client' },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    paymentMethod: {
      type: String,
      enum: ['Card', 'UPI', 'Bank Transfer', 'Apple Pay', 'Crypto', 'Wallet'],
      required: true,
    },
    status: {
      type: String,
      enum: ['success', 'failed', 'pending', 'resolved'],
      required: true,
      index: true,
    },
    failureReason: { type: String, default: null },
    failureCategory: {
      type: String,
      enum: ['Gateway', 'API', 'Database', 'Authentication', 'Risk', 'Customer', null],
      default: null,
    },
    timestamp: { type: Date, default: Date.now, index: true },
    gateway: {
      type: String,
      enum: ['Stripe', 'Adyen', 'PayPal', 'Checkout.com', 'Razorpay'],
      required: true,
    },
    region: {
      type: String,
      enum: ['North America', 'Europe', 'APAC', 'LATAM', 'Middle East'],
      default: 'North America',
    },
    retryCount: { type: Number, default: 0 },
    pendingDurationMinutes: { type: Number, default: 0 },
    priority: {
      type: String,
      enum: ['critical', 'high', 'medium', 'low'],
      default: 'medium',
    },
    riskScore: { type: Number, default: 12 },
    latencyMs: { type: Number, default: 145 },
    resolutionNote: { type: String, default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Transaction = mongoose.model('Transaction', transactionSchema);
