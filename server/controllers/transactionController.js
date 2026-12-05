import { Transaction } from '../models/Transaction.js';
import { SystemEvent } from '../models/SystemEvent.js';

export function getRangeStartDate(range = 'today') {
  const now = new Date();
  if (range === 'today') {
    return new Date(now.getTime() - 24 * 60 * 60 * 1000);
  }
  if (range === '7d') {
    return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  }
  if (range === '30d') {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }
  return new Date(now.getTime() - 24 * 60 * 60 * 1000);
}

export async function getTransactions(req, res, next) {
  try {
    const {
      range = 'today',
      status,
      paymentMethod,
      gateway,
      search,
      limit = 100,
    } = req.query;

    const query = {
      timestamp: { $gte: getRangeStartDate(range) },
    };

    if (status && status !== 'all') query.status = status;
    if (paymentMethod && paymentMethod !== 'all') query.paymentMethod = paymentMethod;
    if (gateway && gateway !== 'all') query.gateway = gateway;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { transactionId: regex },
        { customerId: regex },
        { customerName: regex },
        { failureReason: regex },
        { gateway: regex },
      ];
    }

    const transactions = await Transaction.find(query)
      .sort({ timestamp: -1 })
      .limit(Math.min(Number(limit) || 100, 250))
      .lean();

    res.json({ success: true, count: transactions.length, data: transactions });
  } catch (err) {
    next(err);
  }
}

export async function getFailedTransactions(req, res, next) {
  try {
    const { range = 'today', gateway, search } = req.query;
    const query = {
      status: 'failed',
      timestamp: { $gte: getRangeStartDate(range) },
    };
    if (gateway && gateway !== 'all') query.gateway = gateway;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { transactionId: regex },
        { customerId: regex },
        { failureReason: regex },
        { gateway: regex },
      ];
    }

    const data = await Transaction.find(query).sort({ timestamp: -1 }).lean();
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

export async function getPendingTransactions(req, res, next) {
  try {
    const { range = '7d' } = req.query;
    const query = {
      status: 'pending',
      timestamp: { $gte: getRangeStartDate(range) },
    };
    const data = await Transaction.find(query)
      .sort({ pendingDurationMinutes: -1, timestamp: -1 })
      .lean();
    res.json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

export async function retryTransaction(req, res, next) {
  try {
    const { id } = req.params;
    const tx = await Transaction.findOne({
      $or: [{ transactionId: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])],
    });

    if (!tx) {
      return res.status(404).json({ success: false, error: `Transaction ${id} not found` });
    }

    tx.retryCount += 1;
    // Demo simulation: retrying succeeds ~80% of the time (or always after 2nd retry) for crisp live demos
    const succeeded = tx.retryCount >= 2 || Math.random() > 0.2;

    if (succeeded) {
      tx.status = 'success';
      tx.latencyMs = 138;
      tx.pendingDurationMinutes = 0;
      tx.resolutionNote = `Demo retry #${tx.retryCount} succeeded via failover route`;
      tx.resolvedAt = new Date();
    } else {
      tx.latencyMs = 1420;
    }

    await tx.save();

    const evt = await SystemEvent.create({
      eventId: `EVT-${Date.now().toString().slice(-6)}`,
      title: succeeded
        ? `Transaction ${tx.transactionId} Recovered on Retry #${tx.retryCount}`
        : `Transaction ${tx.transactionId} Retry #${tx.retryCount} Deferred`,
      description: succeeded
        ? `Demo payment retry via ${tx.gateway} cleared successfully ($${tx.amount.toFixed(2)}).`
        : `Upstream gateway ${tx.gateway} returned transient timeout on retry #${tx.retryCount}.`,
      category: 'transaction',
      severity: succeeded ? 'success' : 'warning',
      source: `retry-orchestrator-${tx.gateway.toLowerCase()}`,
      relatedTransactionId: tx.transactionId,
      timestamp: new Date(),
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('transaction:updated', tx);
      io.emit('event:created', evt);
    }

    res.json({
      success: true,
      recovered: succeeded,
      message: succeeded
        ? `${tx.transactionId} retried and succeeded!`
        : `${tx.transactionId} retry #${tx.retryCount} deferred by gateway. Try again or resolve manually.`,
      data: tx,
      event: evt,
    });
  } catch (err) {
    next(err);
  }
}

export async function resolveTransaction(req, res, next) {
  try {
    const { id } = req.params;
    const { resolutionNote = 'Manually resolved by operations engineer' } = req.body || {};

    const tx = await Transaction.findOne({
      $or: [{ transactionId: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])],
    });

    if (!tx) {
      return res.status(404).json({ success: false, error: `Transaction ${id} not found` });
    }

    tx.status = 'resolved';
    tx.resolutionNote = resolutionNote;
    tx.resolvedAt = new Date();
    tx.pendingDurationMinutes = 0;
    await tx.save();

    const evt = await SystemEvent.create({
      eventId: `EVT-${Date.now().toString().slice(-6)}`,
      title: `Transaction ${tx.transactionId} Marked Resolved`,
      description: resolutionNote,
      category: 'incident',
      severity: 'success',
      source: 'resolution-centre',
      relatedTransactionId: tx.transactionId,
      timestamp: new Date(),
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('transaction:updated', tx);
      io.emit('event:created', evt);
    }

    res.json({
      success: true,
      message: `${tx.transactionId} marked as resolved.`,
      data: tx,
      event: evt,
    });
  } catch (err) {
    next(err);
  }
}
