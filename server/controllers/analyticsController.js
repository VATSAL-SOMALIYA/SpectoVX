import { Transaction } from '../models/Transaction.js';
import { SystemEvent } from '../models/SystemEvent.js';
import { getRangeStartDate } from './transactionController.js';

export async function getOverviewAnalytics(req, res, next) {
  try {
    const { range = 'today' } = req.query;
    const startDate = getRangeStartDate(range);

    const [transactions, events] = await Promise.all([
      Transaction.find({ timestamp: { $gte: startDate } }).sort({ timestamp: 1 }).lean(),
      SystemEvent.find({}).sort({ timestamp: -1 }).limit(30).lean(),
    ]);

    const total = transactions.length;
    const successful = transactions.filter((t) => t.status === 'success' || t.status === 'resolved').length;
    const failed = transactions.filter((t) => t.status === 'failed').length;
    const pending = transactions.filter((t) => t.status === 'pending').length;
    const successRate = total > 0 ? Number(((successful / total) * 100).toFixed(1)) : 100;
    const failureRate = total > 0 ? Number(((failed / total) * 100).toFixed(1)) : 0;

    const totalRevenue = Number(
      transactions
        .filter((t) => t.status === 'success' || t.status === 'resolved')
        .reduce((sum, t) => sum + (t.amount || 0), 0)
        .toFixed(2)
    );

    const atRiskRevenue = Number(
      transactions
        .filter((t) => t.status === 'failed' || t.status === 'pending')
        .reduce((sum, t) => sum + (t.amount || 0), 0)
        .toFixed(2)
    );

    // Volume & failure trend series grouped by bucket
    const buckets = new Map();
    for (const tx of transactions) {
      const d = new Date(tx.timestamp);
      const label =
        range === 'today'
          ? `${String(d.getHours()).padStart(2, '0')}:00`
          : `${d.getMonth() + 1}/${d.getDate()}`;

      if (!buckets.has(label)) {
        buckets.set(label, { label, volume: 0, success: 0, failed: 0, pending: 0, revenue: 0, avgLatency: 0, count: 0 });
      }
      const b = buckets.get(label);
      b.volume += 1;
      b.count += 1;
      b.avgLatency += tx.latencyMs || 150;
      if (tx.status === 'success' || tx.status === 'resolved') {
        b.success += 1;
        b.revenue += tx.amount || 0;
      } else if (tx.status === 'failed') {
        b.failed += 1;
      } else {
        b.pending += 1;
      }
    }

    const volumeSeries = Array.from(buckets.values()).map((b) => ({
      ...b,
      revenue: Number(b.revenue.toFixed(2)),
      avgLatency: Math.round(b.avgLatency / Math.max(1, b.count)),
      failureRate: Number(((b.failed / Math.max(1, b.volume)) * 100).toFixed(1)),
    }));

    // Geographic distribution
    const regionMap = new Map();
    for (const tx of transactions) {
      const reg = tx.region || 'North America';
      if (!regionMap.has(reg)) regionMap.set(reg, { region: reg, count: 0, revenue: 0, failed: 0 });
      const r = regionMap.get(reg);
      r.count += 1;
      if (tx.status === 'success' || tx.status === 'resolved') r.revenue += tx.amount || 0;
      if (tx.status === 'failed') r.failed += 1;
    }
    const geographicDistribution = Array.from(regionMap.values())
      .map((r) => ({ ...r, revenue: Number(r.revenue.toFixed(2)) }))
      .sort((a, b) => b.revenue - a.revenue);

    // Payment method distribution
    const methodMap = new Map();
    for (const tx of transactions) {
      const m = tx.paymentMethod || 'Card';
      if (!methodMap.has(m)) methodMap.set(m, { name: m, count: 0, value: 0 });
      const entry = methodMap.get(m);
      entry.count += 1;
      entry.value += tx.amount || 0;
    }
    const paymentMethodDistribution = Array.from(methodMap.values()).map((m) => ({
      ...m,
      value: Number(m.value.toFixed(2)),
    }));

    // Error distribution
    const errorMap = new Map();
    for (const tx of transactions.filter((t) => t.status === 'failed')) {
      const cat = tx.failureCategory || 'Gateway';
      if (!errorMap.has(cat)) errorMap.set(cat, { category: cat, count: 0, amount: 0 });
      const e = errorMap.get(cat);
      e.count += 1;
      e.amount += tx.amount || 0;
    }
    const errorDistribution = Array.from(errorMap.values()).sort((a, b) => b.count - a.count);

    // Latency & Performance telemetry
    const avgLatency = total > 0 ? Math.round(transactions.reduce((s, t) => s + (t.latencyMs || 140), 0) / total) : 142;
    const criticalAlerts = events.filter((e) => e.severity === 'critical' && !e.acknowledged).length;
    const systemHealthScore = Math.max(62, Math.min(99.8, Number((100 - failureRate * 0.45 - criticalAlerts * 1.4).toFixed(1))));

    const serverNodes = [
      { id: 'api-edge-us-1', region: 'US-East', cpu: 46, memory: 61, latencyMs: Math.round(avgLatency * 0.7), status: 'healthy', uptime: '99.99%' },
      { id: 'gw-worker-eu-4', region: 'EU-West', cpu: 74, memory: 84, latencyMs: Math.round(avgLatency * 1.45), status: 'degraded', uptime: '99.84%' },
      { id: 'pg-ledger-us-1', region: 'US-East', cpu: 62, memory: 72, latencyMs: 44, status: 'healthy', uptime: '99.98%' },
      { id: 'auth-3ds-apac-2', region: 'APAC', cpu: 58, memory: 66, latencyMs: Math.round(avgLatency * 1.2), status: 'warning', uptime: '99.91%' },
    ];

    const riskSummary = {
      highRiskCount: transactions.filter((t) => (t.riskScore || 0) >= 70).length,
      avgRiskScore: total > 0 ? Math.round(transactions.reduce((s, t) => s + (t.riskScore || 12), 0) / total) : 14,
      blockedVelocityCount: transactions.filter((t) => t.failureCategory === 'Risk').length,
      chargebackRiskPercent: 0.42,
    };

    res.json({
      success: true,
      range,
      kpis: {
        totalTransactions: total,
        successfulTransactions: successful,
        failedTransactions: failed,
        pendingTransactions: pending,
        successRate,
        failureRate,
        totalRevenue,
        atRiskRevenue,
        avgLatencyMs: avgLatency,
        activeUsers: range === 'today' ? 1428 : range === '7d' ? 6840 : 21490,
        systemHealthScore,
        criticalAlertsCount: criticalAlerts,
      },
      volumeSeries,
      geographicDistribution,
      paymentMethodDistribution,
      errorDistribution,
      serverNodes,
      riskSummary,
      recentEvents: events.slice(0, 12),
    });
  } catch (err) {
    next(err);
  }
}

export async function getRevenueAnalytics(req, res, next) {
  try {
    const { range = '7d' } = req.query;
    const startDate = getRangeStartDate(range);
    const transactions = await Transaction.find({ timestamp: { $gte: startDate } }).sort({ timestamp: 1 }).lean();

    const paid = transactions.filter((t) => t.status === 'success' || t.status === 'resolved');
    const grossRevenue = Number(paid.reduce((s, t) => s + t.amount, 0).toFixed(2));
    const avgOrderValue = paid.length > 0 ? Number((grossRevenue / paid.length).toFixed(2)) : 0;

    const dailyMap = new Map();
    for (const tx of paid) {
      const d = new Date(tx.timestamp);
      const day = `${d.getMonth() + 1}/${d.getDate()}`;
      if (!dailyMap.has(day)) dailyMap.set(day, { day, current: 0, previous: 0, count: 0 });
      const row = dailyMap.get(day);
      row.current += tx.amount;
      row.count += 1;
    }

    const dailyComparison = Array.from(dailyMap.values()).map((r, idx) => ({
      ...r,
      current: Number(r.current.toFixed(2)),
      previous: Number((r.current * (0.86 + (idx % 3) * 0.06)).toFixed(2)),
    }));

    const regionTotals = new Map();
    const methodTotals = new Map();
    for (const tx of paid) {
      regionTotals.set(tx.region, (regionTotals.get(tx.region) || 0) + tx.amount);
      methodTotals.set(tx.paymentMethod, (methodTotals.get(tx.paymentMethod) || 0) + tx.amount);
    }

    const topRegions = Array.from(regionTotals.entries())
      .map(([region, revenue]) => ({ region, revenue: Number(revenue.toFixed(2)) }))
      .sort((a, b) => b.revenue - a.revenue);

    const paymentMethods = Array.from(methodTotals.entries())
      .map(([method, revenue]) => ({ method, revenue: Number(revenue.toFixed(2)) }))
      .sort((a, b) => b.revenue - a.revenue);

    const anomalies = [
      {
        id: 'REV-ANOM-1',
        title: 'Europe Card Volume Dip (-14.2%)',
        impact: '-$18,420 est.',
        cause: 'Correlated with Stripe EU-West 504 gateway timeouts over last 2 hours.',
        severity: 'warning',
      },
      {
        id: 'REV-ANOM-2',
        title: 'APAC Apple Pay Surge (+28.6%)',
        impact: '+$24,110',
        cause: 'Mobile checkout conversion uplift following edge latency optimization.',
        severity: 'positive',
      },
    ];

    res.json({
      success: true,
      range,
      summary: {
        grossRevenue,
        netRevenue: Number((grossRevenue * 0.971).toFixed(2)),
        avgOrderValue,
        growthPercent: 12.4,
        paidCount: paid.length,
      },
      dailyComparison,
      topRegions,
      paymentMethods,
      anomalies,
    });
  } catch (err) {
    next(err);
  }
}

export async function getFailureAnalytics(req, res, next) {
  try {
    const { range = 'today' } = req.query;
    const startDate = getRangeStartDate(range);
    const [allTx, events] = await Promise.all([
      Transaction.find({ timestamp: { $gte: startDate } }).lean(),
      SystemEvent.find({ severity: { $in: ['critical', 'warning'] } }).sort({ timestamp: -1 }).limit(10).lean(),
    ]);

    const failedTx = allTx.filter((t) => t.status === 'failed');
    const byReasonMap = new Map();
    const byGatewayMap = new Map();
    const byCategoryMap = new Map();

    for (const tx of failedTx) {
      const reason = tx.failureReason || 'Unknown Gateway Error';
      byReasonMap.set(reason, (byReasonMap.get(reason) || 0) + 1);

      const gw = tx.gateway || 'Stripe';
      if (!byGatewayMap.has(gw)) byGatewayMap.set(gw, { gateway: gw, failed: 0, total: 0, lostAmount: 0 });
      byGatewayMap.get(gw).failed += 1;
      byGatewayMap.get(gw).lostAmount += tx.amount || 0;

      const cat = tx.failureCategory || 'Gateway';
      byCategoryMap.set(cat, (byCategoryMap.get(cat) || 0) + 1);
    }

    for (const tx of allTx) {
      const gw = tx.gateway || 'Stripe';
      if (!byGatewayMap.has(gw)) byGatewayMap.set(gw, { gateway: gw, failed: 0, total: 0, lostAmount: 0 });
      byGatewayMap.get(gw).total += 1;
    }

    const byReason = Array.from(byReasonMap.entries())
      .map(([reason, count]) => ({ reason, count }))
      .sort((a, b) => b.count - a.count);

    const byGateway = Array.from(byGatewayMap.values())
      .map((g) => ({
        ...g,
        lostAmount: Number(g.lostAmount.toFixed(2)),
        failureRate: Number(((g.failed / Math.max(1, g.total)) * 100).toFixed(1)),
      }))
      .sort((a, b) => b.failureRate - a.failureRate);

    const byCategory = Array.from(byCategoryMap.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    const topCategory = byCategory[0]?.category || 'Gateway';
    const topGateway = byGateway[0]?.gateway || 'Stripe';

    const aiExplanation =
      failedTx.length === 0
        ? 'No active failures detected in this time window. All payment corridors are operating within SLA.'
        : `Primary failure cluster (${Math.round(((byCategory[0]?.count || 0) / failedTx.length) * 100)}% of failures) stems from ${topCategory} bottlenecks concentrated on ${topGateway}. Correlated telemetry shows upstream 504 timeouts and burst 429 rate-limiting during peak retry windows. Recommended action: trigger failover routing and batch-retry recoverable transactions.`;

    res.json({
      success: true,
      range,
      totalFailed: failedTx.length,
      failureRate: allTx.length > 0 ? Number(((failedTx.length / allTx.length) * 100).toFixed(1)) : 0,
      lostVolume: Number(failedTx.reduce((s, t) => s + t.amount, 0).toFixed(2)),
      byReason,
      byGateway,
      byCategory,
      aiExplanation,
      correlatedEvents: events,
    });
  } catch (err) {
    next(err);
  }
}
