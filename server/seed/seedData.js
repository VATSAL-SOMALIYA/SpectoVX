import { Transaction } from '../models/Transaction.js';
import { SystemEvent } from '../models/SystemEvent.js';
import { UserPreference } from '../models/UserPreference.js';

const CUSTOMERS = [
  ['CUS-8821', 'Acme Cloud Corp'],
  ['CUS-4910', 'NovaPay Retail'],
  ['CUS-3104', 'Vanguard Logistics'],
  ['CUS-7742', 'Helios AI Labs'],
  ['CUS-1093', 'Orion Media Group'],
  ['CUS-6520', 'Kinetix Mobility'],
  ['CUS-9384', 'Aether FinTech'],
  ['CUS-2219', 'Solstice Commerce'],
  ['CUS-5601', 'Apex Health Systems'],
  ['CUS-7140', 'QuantumSaaS Inc'],
  ['CUS-8492', 'Vertex Robotics'],
  ['CUS-3920', 'Lumina Streaming'],
];

const PAYMENT_METHODS = ['Card', 'UPI', 'Bank Transfer', 'Apple Pay', 'Wallet', 'Crypto'];
const GATEWAYS = ['Stripe', 'Adyen', 'PayPal', 'Checkout.com', 'Razorpay'];
const REGIONS = ['North America', 'Europe', 'APAC', 'LATAM', 'Middle East'];

const FAILURE_PROFILES = [
  { reason: 'Gateway Timeout (504)', category: 'Gateway', gateway: 'Stripe', weight: 32 },
  { reason: 'API Rate Limit Exceeded (429)', category: 'API', gateway: 'Checkout.com', weight: 22 },
  { reason: '3DS Authentication Failed', category: 'Authentication', gateway: 'Adyen', weight: 18 },
  { reason: 'DB Lock Contention on Ledger', category: 'Database', gateway: 'Stripe', weight: 12 },
  { reason: 'Fraud Velocity Rule Triggered', category: 'Risk', gateway: 'PayPal', weight: 10 },
  { reason: 'Insufficient Funds', category: 'Customer', gateway: 'Razorpay', weight: 6 },
];

function hoursAgo(h) {
  return new Date(Date.now() - h * 60 * 60 * 1000);
}

function daysAgo(d, extraHours = 0) {
  return new Date(Date.now() - (d * 24 + extraHours) * 60 * 60 * 1000);
}

export function generateSeedTransactions() {
  const docs = [];
  let seq = 10420;

  // 1. Today's high-visibility transactions (36 transactions within last 18 hours)
  for (let i = 0; i < 36; i++) {
    seq += 1;
    const [customerId, customerName] = CUSTOMERS[i % CUSTOMERS.length];
    const method = PAYMENT_METHODS[i % PAYMENT_METHODS.length];
    const region = REGIONS[i % REGIONS.length];

    let status = 'success';
    let failureReason = null;
    let failureCategory = null;
    let gateway = GATEWAYS[i % GATEWAYS.length];
    let pendingDurationMinutes = 0;
    let priority = 'low';
    let retryCount = 0;
    let riskScore = 8 + (i % 19);
    let latencyMs = 110 + (i % 9) * 18;

    if (i < 11) {
      status = 'failed';
      const profile = FAILURE_PROFILES[i % FAILURE_PROFILES.length];
      failureReason = profile.reason;
      failureCategory = profile.category;
      gateway = profile.gateway;
      priority = i < 4 ? 'critical' : 'high';
      retryCount = i % 3;
      riskScore = 54 + (i % 38);
      latencyMs = 950 + (i % 7) * 420;
    } else if (i >= 11 && i < 18) {
      status = 'pending';
      pendingDurationMinutes = 18 + (i - 11) * 29;
      priority = pendingDurationMinutes > 120 ? 'critical' : pendingDurationMinutes > 60 ? 'high' : 'medium';
      retryCount = i % 2;
      riskScore = 32 + (i % 25);
      latencyMs = 460 + (i % 5) * 140;
    } else if (i === 18) {
      status = 'resolved';
      failureReason = 'Gateway Timeout (504)';
      failureCategory = 'Gateway';
      priority = 'medium';
      retryCount = 2;
    }

    const amount = Number((125 + ((i * 271) % 4850) + (i % 5) * 0.45).toFixed(2));
    docs.push({
      transactionId: `TXN-${seq}`,
      customerId,
      customerName,
      amount,
      currency: 'USD',
      paymentMethod: method,
      status,
      failureReason,
      failureCategory,
      timestamp: hoursAgo((i * 0.45) + 0.1),
      gateway,
      region,
      retryCount,
      pendingDurationMinutes,
      priority,
      riskScore,
      latencyMs,
      resolutionNote: status === 'resolved' ? 'Auto-recovered via failover gateway route' : null,
      resolvedAt: status === 'resolved' ? hoursAgo(1.2) : null,
    });
  }

  // 2. Last 7 days transactions (72 transactions across days 1..6)
  for (let d = 1; d <= 6; d++) {
    for (let j = 0; j < 12; j++) {
      seq += 1;
      const [customerId, customerName] = CUSTOMERS[(d + j) % CUSTOMERS.length];
      const method = PAYMENT_METHODS[(d * 2 + j) % PAYMENT_METHODS.length];
      const region = REGIONS[(d + j * 2) % REGIONS.length];

      let status = 'success';
      let failureReason = null;
      let failureCategory = null;
      let gateway = GATEWAYS[(d + j) % GATEWAYS.length];
      let priority = 'low';
      let latencyMs = 120 + (j % 6) * 22;

      if (j < 2) {
        status = 'failed';
        const profile = FAILURE_PROFILES[(d + j) % FAILURE_PROFILES.length];
        failureReason = profile.reason;
        failureCategory = profile.category;
        gateway = profile.gateway;
        priority = 'high';
        latencyMs = 1100 + j * 380;
      } else if (j === 2 && d <= 2) {
        status = 'pending';
        priority = 'medium';
      }

      const amount = Number((210 + ((d * 419 + j * 187) % 5200)).toFixed(2));
      docs.push({
        transactionId: `TXN-${seq}`,
        customerId,
        customerName,
        amount,
        currency: 'USD',
        paymentMethod: method,
        status,
        failureReason,
        failureCategory,
        timestamp: daysAgo(d, j * 1.6),
        gateway,
        region,
        retryCount: status === 'failed' ? 1 : 0,
        pendingDurationMinutes: status === 'pending' ? 45 + j * 10 : 0,
        priority,
        riskScore: status === 'failed' ? 66 : 14 + (j % 15),
        latencyMs,
      });
    }
  }

  // 3. Days 7..29 transactions (60 transactions for 30-day analytics)
  for (let d = 7; d <= 28; d++) {
    for (let k = 0; k < 3; k++) {
      seq += 1;
      const [customerId, customerName] = CUSTOMERS[(d + k) % CUSTOMERS.length];
      const isFailed = d % 4 === 0 && k === 0;
      const profile = FAILURE_PROFILES[d % FAILURE_PROFILES.length];
      docs.push({
        transactionId: `TXN-${seq}`,
        customerId,
        customerName,
        amount: Number((340 + ((d * 313 + k * 541) % 6400)).toFixed(2)),
        currency: 'USD',
        paymentMethod: PAYMENT_METHODS[(d + k) % PAYMENT_METHODS.length],
        status: isFailed ? 'failed' : 'success',
        failureReason: isFailed ? profile.reason : null,
        failureCategory: isFailed ? profile.category : null,
        timestamp: daysAgo(d, k * 5),
        gateway: isFailed ? profile.gateway : GATEWAYS[(d + k) % GATEWAYS.length],
        region: REGIONS[(d + k) % REGIONS.length],
        retryCount: isFailed ? 1 : 0,
        pendingDurationMinutes: 0,
        priority: isFailed ? 'high' : 'low',
        riskScore: isFailed ? 62 : 11,
        latencyMs: isFailed ? 1320 : 135 + k * 25,
      });
    }
  }

  return docs;
}

export function generateSeedEvents() {
  return [
    {
      eventId: 'EVT-9001',
      title: 'Stripe EU-West Gateway Latency Spike (p95 > 2,400ms)',
      description: 'Upstream settlement endpoint experiencing TLS handshake delays causing 504 Gateway Timeouts on high-value card charges.',
      category: 'gateway',
      severity: 'critical',
      source: 'stripe-gateway-eu-west',
      relatedTransactionId: 'TXN-10421',
      metadata: { p95Ms: 2480, region: 'Europe', affectedRate: '14.2%' },
      timestamp: hoursAgo(0.35),
    },
    {
      eventId: 'EVT-9002',
      title: 'Checkout.com API Rate Limit Threshold Breached (429)',
      description: 'Burst retry storm triggered 429 Too Many Requests responses from Checkout.com token exchange endpoint.',
      category: 'api',
      severity: 'critical',
      source: 'checkout-api-proxy-02',
      relatedTransactionId: 'TXN-10422',
      metadata: { httpStatus: 429, rpm: 4820, limit: 4500 },
      timestamp: hoursAgo(0.75),
    },
    {
      eventId: 'EVT-9003',
      title: 'Adyen 3DS2 Challenge Service Degraded',
      description: 'Issuer ACS callback latency increased in APAC region; 3DS challenges timing out after 12 seconds.',
      category: 'auth',
      severity: 'warning',
      source: 'adyen-3ds-broker',
      relatedTransactionId: 'TXN-10423',
      metadata: { timeoutRate: '8.7%', region: 'APAC' },
      timestamp: hoursAgo(1.2),
    },
    {
      eventId: 'EVT-9004',
      title: 'PostgreSQL Ledger Primary Lock Contention',
      description: 'Concurrent settlement batch jobs caused brief row-level lock contention on ledger_entries table.',
      category: 'database',
      severity: 'critical',
      source: 'pg-ledger-primary-us',
      relatedTransactionId: 'TXN-10424',
      metadata: { lockWaitMs: 1840, activeConnections: 142 },
      timestamp: hoursAgo(1.8),
    },
    {
      eventId: 'EVT-9005',
      title: 'Risk Engine Velocity Alert: Burst Card Testing Blocked',
      description: 'Automated fraud shield flagged 3 rapid sequential attempts from unverified BIN range.',
      category: 'transaction',
      severity: 'warning',
      source: 'risk-shield-v3',
      relatedTransactionId: 'TXN-10425',
      metadata: { riskScore: 89, rule: 'VELOCITY_BIN_5M' },
      timestamp: hoursAgo(2.3),
    },
    {
      eventId: 'EVT-9006',
      title: 'Worker Node EU-04 Memory Pressure (84%)',
      description: 'Queue consumer pod experienced elevated heap allocation during webhook replay.',
      category: 'server',
      severity: 'warning',
      source: 'k8s-worker-eu-04',
      metadata: { cpu: '71%', memory: '84%' },
      timestamp: hoursAgo(3.1),
    },
    {
      eventId: 'EVT-9007',
      title: 'Pending Settlement Queue Exceeded 120m SLA',
      description: '7 pending bank transfer and UPI transactions awaiting asynchronous confirmation past SLA threshold.',
      category: 'incident',
      severity: 'warning',
      source: 'settlement-watcher',
      relatedTransactionId: 'TXN-10435',
      metadata: { queueDepth: 7, maxWaitMinutes: 192 },
      timestamp: hoursAgo(3.8),
    },
    {
      eventId: 'EVT-9008',
      title: 'Automated Failover Route Activated for Stripe US-East',
      description: 'Circuit breaker rerouted 20% of card volume to secondary acquiring pool; recovery confirmed.',
      category: 'gateway',
      severity: 'success',
      source: 'smart-router-core',
      relatedTransactionId: 'TXN-10439',
      metadata: { recoveryRate: '99.1%' },
      timestamp: hoursAgo(4.5),
    },
    {
      eventId: 'EVT-9009',
      title: 'API Gateway Edge Cache Warmup Completed',
      description: 'Zero-downtime deployment of intent-routing edge nodes completed across 14 regions.',
      category: 'server',
      severity: 'info',
      source: 'edge-orchestrator',
      metadata: { regions: 14, latencyDelta: '-14ms' },
      timestamp: hoursAgo(6.2),
    },
  ];
}

export async function ensureSeeded(force = false) {
  const txCount = await Transaction.countDocuments();
  const evtCount = await SystemEvent.countDocuments();

  if (force) {
    await Transaction.deleteMany({});
    await SystemEvent.deleteMany({});
  }

  if (force || txCount === 0) {
    const txDocs = generateSeedTransactions();
    await Transaction.insertMany(txDocs);
    console.log(`[Seed] Inserted ${txDocs.length} demo transactions.`);
  }

  if (force || evtCount === 0) {
    const evtDocs = generateSeedEvents();
    await SystemEvent.insertMany(evtDocs);
    console.log(`[Seed] Inserted ${evtDocs.length} demo system events.`);
  }

  const pref = await UserPreference.findOne({ sessionId: 'default-demo-user' });
  if (!pref) {
    await UserPreference.create({ sessionId: 'default-demo-user' });
    console.log('[Seed] Initialized default UserPreference.');
  }
}
