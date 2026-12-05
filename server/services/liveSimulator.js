import { Transaction } from '../models/Transaction.js';
import { SystemEvent } from '../models/SystemEvent.js';

const CUSTOMERS = [
  ['CUS-8821', 'Acme Cloud Corp'],
  ['CUS-4910', 'NovaPay Retail'],
  ['CUS-7742', 'Helios AI Labs'],
  ['CUS-6520', 'Kinetix Mobility'],
  ['CUS-9384', 'Aether FinTech'],
];
const METHODS = ['Card', 'UPI', 'Apple Pay', 'Bank Transfer', 'Wallet'];
const GATEWAYS = ['Stripe', 'Adyen', 'PayPal', 'Checkout.com', 'Razorpay'];
const REGIONS = ['North America', 'Europe', 'APAC', 'LATAM'];
const FAILURES = [
  { reason: 'Gateway Timeout (504)', category: 'Gateway' },
  { reason: 'API Rate Limit Exceeded (429)', category: 'API' },
  { reason: '3DS Authentication Failed', category: 'Authentication' },
];

export function startLiveSimulator(io) {
  const intervalMs = Number(process.env.LIVE_SIMULATION_INTERVAL_MS) || 8500;

  return setInterval(async () => {
    try {
      // Keep collection tidy for demo performance (cap at ~260 docs)
      const count = await Transaction.countDocuments();
      if (count > 260) {
        const oldest = await Transaction.find({}).sort({ timestamp: 1 }).limit(15).select('_id');
        await Transaction.deleteMany({ _id: { $in: oldest.map((d) => d._id) } });
      }

      const roll = Math.random();
      const status = roll < 0.72 ? 'success' : roll < 0.88 ? 'failed' : 'pending';
      const [customerId, customerName] = CUSTOMERS[Math.floor(Math.random() * CUSTOMERS.length)];
      const gateway = GATEWAYS[Math.floor(Math.random() * GATEWAYS.length)];
      const failProfile = status === 'failed' ? FAILURES[Math.floor(Math.random() * FAILURES.length)] : null;

      const tx = await Transaction.create({
        transactionId: `TXN-${Math.floor(20000 + Math.random() * 79999)}`,
        customerId,
        customerName,
        amount: Number((75 + Math.random() * 2400).toFixed(2)),
        currency: 'USD',
        paymentMethod: METHODS[Math.floor(Math.random() * METHODS.length)],
        status,
        failureReason: failProfile ? failProfile.reason : null,
        failureCategory: failProfile ? failProfile.category : null,
        timestamp: new Date(),
        gateway,
        region: REGIONS[Math.floor(Math.random() * REGIONS.length)],
        retryCount: 0,
        pendingDurationMinutes: status === 'pending' ? Math.floor(5 + Math.random() * 40) : 0,
        priority: status === 'failed' ? 'high' : status === 'pending' ? 'medium' : 'low',
        riskScore: status === 'failed' ? 68 : Math.floor(8 + Math.random() * 22),
        latencyMs: status === 'failed' ? Math.floor(900 + Math.random() * 1400) : Math.floor(95 + Math.random() * 130),
      });

      io.emit('transaction:created', tx);

      if (status === 'failed') {
        const evt = await SystemEvent.create({
          eventId: `EVT-${Date.now().toString().slice(-6)}`,
          title: `Live Failure Alert: ${tx.transactionId} (${gateway})`,
          description: `${failProfile.reason} on $${tx.amount.toFixed(2)} ${tx.paymentMethod} charge for ${customerName}.`,
          category: failProfile.category.toLowerCase(),
          severity: 'warning',
          source: `live-stream-${gateway.toLowerCase()}`,
          relatedTransactionId: tx.transactionId,
          timestamp: new Date(),
        });
        io.emit('event:created', evt);
      }
    } catch (err) {
      console.error('[LiveSimulator] Error:', err.message);
    }
  }, intervalMs);
}
