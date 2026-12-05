import { SystemEvent } from '../models/SystemEvent.js';
import { Transaction } from '../models/Transaction.js';
import { getRangeStartDate } from './transactionController.js';

export async function getEvents(req, res, next) {
  try {
    const { range = '7d', severity, category, limit = 40 } = req.query;
    const query = {
      timestamp: { $gte: getRangeStartDate(range) },
    };
    if (severity && severity !== 'all') query.severity = severity;
    if (category && category !== 'all') query.category = category;

    const events = await SystemEvent.find(query)
      .sort({ timestamp: -1 })
      .limit(Math.min(Number(limit) || 40, 100))
      .lean();

    res.json({ success: true, count: events.length, data: events });
  } catch (err) {
    next(err);
  }
}

export async function acknowledgeEvent(req, res, next) {
  try {
    const { id } = req.params;
    const evt = await SystemEvent.findOneAndUpdate(
      { $or: [{ eventId: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])] },
      { acknowledged: true },
      { new: true }
    );
    if (!evt) {
      return res.status(404).json({ success: false, error: 'Event not found' });
    }

    const io = req.app.get('io');
    if (io) io.emit('event:updated', evt);

    res.json({ success: true, data: evt });
  } catch (err) {
    next(err);
  }
}

export async function escalateIncident(req, res, next) {
  try {
    const { title, description, relatedTransactionId, severity = 'critical' } = req.body || {};

    const evt = await SystemEvent.create({
      eventId: `INC-${Date.now().toString().slice(-6)}`,
      title: title || 'Escalated Payment Operations Incident',
      description: description || 'On-call SRE & Payment Gateway engineering notified for immediate triage.',
      category: 'incident',
      severity,
      source: 'resolution-centre-escalation',
      relatedTransactionId: relatedTransactionId || null,
      timestamp: new Date(),
    });

    const io = req.app.get('io');
    if (io) io.emit('event:created', evt);

    res.status(201).json({
      success: true,
      message: 'Incident escalated to on-call engineering team.',
      data: evt,
    });
  } catch (err) {
    next(err);
  }
}

export async function generateIncidentReport(req, res, next) {
  try {
    const { intent = 'investigate_failed_transactions' } = req.body || {};
    const [failed, pending, criticalEvents] = await Promise.all([
      Transaction.find({ status: 'failed' }).sort({ timestamp: -1 }).limit(15).lean(),
      Transaction.find({ status: 'pending' }).sort({ timestamp: -1 }).limit(10).lean(),
      SystemEvent.find({ severity: { $in: ['critical', 'warning'] } }).sort({ timestamp: -1 }).limit(8).lean(),
    ]);

    const totalAtRisk = [...failed, ...pending].reduce((sum, t) => sum + (t.amount || 0), 0);

    const report = {
      reportId: `RPT-${Date.now().toString().slice(-6)}`,
      generatedAt: new Date().toISOString(),
      contextIntent: intent,
      summary: {
        failedCount: failed.length,
        pendingCount: pending.length,
        totalExposureUsd: Number(totalAtRisk.toFixed(2)),
        topImpactedGateway: failed[0]?.gateway || 'Stripe',
        primaryFailureReason: failed[0]?.failureReason || 'Gateway Timeout (504)',
      },
      recommendedPlaybook: [
        'Shift 25% of EU-West card traffic to secondary acquiring failover pool.',
        'Enable exponential backoff on Checkout.com token proxy to clear 429 rate limits.',
        'Batch-retry failed transactions with retryCount < 2 and monitor webhook settlement.',
      ],
      affectedTransactionIds: failed.map((f) => f.transactionId),
      correlatedEventIds: criticalEvents.map((e) => e.eventId),
    };

    const evt = await SystemEvent.create({
      eventId: `EVT-${Date.now().toString().slice(-6)}`,
      title: `Incident Report ${report.reportId} Generated`,
      description: `Automated diagnostic report compiled (${failed.length} failed, ${pending.length} pending, $${report.summary.totalExposureUsd} exposure).`,
      category: 'incident',
      severity: 'info',
      source: 'ai-report-synthesizer',
      timestamp: new Date(),
    });

    const io = req.app.get('io');
    if (io) io.emit('event:created', evt);

    res.json({ success: true, report, event: evt });
  } catch (err) {
    next(err);
  }
}
