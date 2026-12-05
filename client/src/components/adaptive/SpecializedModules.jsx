import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  FileText,
  Flame,
  Layers,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWebMorph } from '../../context/WebMorphContext';
import { formatCurrency, formatRelativeTime, getSeverityClasses } from '../../utils/formatters';

const tooltipStyle = {
  backgroundColor: 'rgba(16, 21, 43, 0.95)',
  border: '1px solid rgba(139, 92, 246, 0.35)',
  borderRadius: '12px',
  color: '#f8fafc',
  fontSize: '12px',
};

export function RootCauseAnalysisWidget() {
  const { failureData } = useWebMorph();
  const byCategory = failureData?.byCategory || [];
  const byGateway = failureData?.byGateway || [];
  const byReason = failureData?.byReason || [];

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
            <Bot className="w-4 h-4 text-violet-300" />
            Root Cause Analysis
          </h3>
          <p className="text-xs text-slate-400">
            Subsystem breakdown across Payment Gateways, API, Database & Authentication
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/25">
          {failureData?.totalFailed || 0} Failed ({failureData?.failureRate || 0}%)
        </span>
      </div>

      {/* AI Diagnostic Explanation */}
      <div className="rounded-xl bg-gradient-to-r from-violet-500/15 via-indigo-500/10 to-cyan-500/10 border border-violet-400/30 p-3.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
        <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 mb-1">
          AI Root-Cause Synthesis
        </div>
        {failureData?.aiExplanation || 'Analyzing correlated gateway and API failure patterns...'}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Failure Categories */}
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3 space-y-2">
          <div className="text-xs font-semibold text-slate-300">Subsystem Breakdown</div>
          {byCategory.length === 0 ? (
            <div className="text-xs text-slate-500 py-4">No subsystem errors detected.</div>
          ) : (
            byCategory.map((c) => (
              <div key={c.category} className="flex items-center justify-between text-xs py-1 border-b border-white/[0.05] last:border-0">
                <span className="text-slate-200">{c.category} Errors</span>
                <span className="font-semibold text-rose-300">{c.count} incidents</span>
              </div>
            ))
          )}
        </div>

        {/* Gateway Failure Rate */}
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3 space-y-2">
          <div className="text-xs font-semibold text-slate-300">Gateway Failure Impact</div>
          {byGateway.slice(0, 4).map((g) => (
            <div key={g.gateway} className="flex items-center justify-between text-xs py-1 border-b border-white/[0.05] last:border-0">
              <span className="text-slate-200">{g.gateway}</span>
              <span className="text-amber-300 font-medium">
                {g.failed}/{g.total} ({g.failureRate}%)
              </span>
            </div>
          ))}
        </div>
      </div>

      {byReason.length > 0 && (
        <div className="h-36 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byReason.slice(0, 5)} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" stroke="#64748b" fontSize={10} />
              <YAxis type="category" dataKey="reason" stroke="#cbd5e1" fontSize={10} width={150} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" name="Count" fill="#8B5CF6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function RelatedEventsTimelineWidget() {
  const { events, acknowledgeEvent } = useWebMorph();
  const [sevFilter, setSevFilter] = useState('all');

  const visibleEvents = useMemo(() => {
    return events.filter((e) => sevFilter === 'all' || e.severity === sevFilter);
  }, [events, sevFilter]);

  return (
    <div className="h-full flex flex-col space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-300" />
            Related Events & System Logs
          </h3>
          <p className="text-xs text-slate-400">API logs, gateway state transitions & correlated transaction events</p>
        </div>
        <select
          value={sevFilter}
          onChange={(e) => setSevFilter(e.target.value)}
          className="px-2.5 py-1 rounded-xl bg-midnight/80 border border-white/10 text-xs text-slate-200"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="warning">Warning</option>
          <option value="info">Info</option>
          <option value="success">Success</option>
        </select>
      </div>

      <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
        {visibleEvents.slice(0, 10).map((evt) => (
          <div
            key={evt.eventId}
            className="rounded-xl bg-white/[0.03] border border-white/[0.07] p-3 flex items-start justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full border ${getSeverityClasses(evt.severity)}`}>
                  {evt.severity}
                </span>
                <span className="text-[11px] font-mono text-violet-300">{evt.source}</span>
                {evt.relatedTransactionId && (
                  <span className="text-[11px] font-mono text-cyan-300">{evt.relatedTransactionId}</span>
                )}
                <span className="text-[10px] text-slate-500">{formatRelativeTime(evt.timestamp)}</span>
              </div>
              <div className="text-xs font-semibold text-white">{evt.title}</div>
              <p className="text-xs text-slate-400">{evt.description}</p>
            </div>
            {!evt.acknowledged && (evt.severity === 'critical' || evt.severity === 'warning') && (
              <button
                onClick={() => acknowledgeEvent(evt.eventId)}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-violet-500/30 text-[11px] text-white shrink-0 transition"
              >
                Ack
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResolutionCentreWidget() {
  const {
    transactions,
    pendingTransactions,
    retryTransaction,
    resolveTransaction,
    escalateIncident,
    generateIncidentReport,
    setConfirmDialog,
  } = useWebMorph();
  const [busyAction, setBusyAction] = useState(null);

  const actionable = useMemo(
    () => transactions.filter((t) => t.status === 'failed' || t.status === 'pending'),
    [transactions]
  );

  const handleBatchRetry = () => {
    const targets = actionable.slice(0, 3);
    if (targets.length === 0) return;
    setConfirmDialog({
      title: `Batch Retry ${targets.length} Demo Transactions?`,
      message: `WebMorph will replay ${targets.map((t) => t.transactionId).join(', ')} through the failover gateway route.`,
      confirmText: 'Run Batch Retry',
      onConfirm: async () => {
        setBusyAction('retry');
        for (const tx of targets) {
          await retryTransaction(tx.transactionId);
        }
        setBusyAction(null);
      },
    });
  };

  const handleResolveTop = () => {
    const target = actionable[0];
    if (!target) return;
    setConfirmDialog({
      title: `Mark ${target.transactionId} Resolved?`,
      message: `Confirm manual resolution for ${target.customerName} (${formatCurrency(target.amount)}).`,
      confirmText: 'Mark Resolved',
      onConfirm: async () => {
        setBusyAction('resolve');
        await resolveTransaction(target.transactionId, 'Cleared via AI Resolution Centre playbook');
        setBusyAction(null);
      },
    });
  };

  const handleEscalate = async () => {
    setBusyAction('escalate');
    await escalateIncident({
      title: 'Escalated Payment Gateway Failure Cluster',
      description: `${actionable.length} unresolved transactions flagged from WebMorph Resolution Centre.`,
      relatedTransactionId: actionable[0]?.transactionId,
    });
    setBusyAction(null);
  };

  const handleReport = async () => {
    setBusyAction('report');
    await generateIncidentReport();
    setBusyAction(null);
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-300" />
            Resolution Centre
          </h3>
          <p className="text-xs text-slate-400">
            AI-recommended remediation actions ({actionable.length} failed/pending items ready)
          </p>
        </div>
      </div>

      <div className="space-y-2 text-xs">
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 p-3 text-emerald-200">
          <strong>Suggested Solution #1:</strong> Replay {Math.min(3, actionable.length)} gateway-timed-out transactions via secondary failover route.
        </div>
        <div className="rounded-xl bg-violet-500/10 border border-violet-400/25 p-3 text-violet-200">
          <strong>Suggested Solution #2:</strong> Clear {pendingTransactions.length} pending settlement locks or escalate degraded EU-West gateway node.
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
        <button
          onClick={handleBatchRetry}
          disabled={Boolean(busyAction) || actionable.length === 0}
          className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:brightness-110 text-white text-xs font-semibold transition disabled:opacity-45"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${busyAction === 'retry' ? 'animate-spin' : ''}`} />
          Retry Top Failed/Pending
        </button>

        <button
          onClick={handleResolveTop}
          disabled={Boolean(busyAction) || actionable.length === 0}
          className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-emerald-200 text-xs font-semibold transition disabled:opacity-45"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Mark Next Resolved
        </button>

        <button
          onClick={handleEscalate}
          disabled={Boolean(busyAction)}
          className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-rose-200 text-xs font-semibold transition disabled:opacity-45"
        >
          <Flame className="w-3.5 h-3.5" />
          Escalate Incident
        </button>

        <button
          onClick={handleReport}
          disabled={Boolean(busyAction)}
          className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/35 text-cyan-200 text-xs font-semibold transition disabled:opacity-45"
        >
          <FileText className="w-3.5 h-3.5" />
          Generate Incident Report
        </button>
      </div>
    </div>
  );
}

export function RevenueDeepDiveWidget() {
  const { revenueData } = useWebMorph();
  const daily = revenueData?.dailyComparison || [];
  const anomalies = revenueData?.anomalies || [];

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-300" />
            Weekly Revenue Comparison & Anomalies
          </h3>
          <p className="text-xs text-slate-400">
            Gross {formatCurrency(revenueData?.summary?.grossRevenue || 0)} • Net {formatCurrency(revenueData?.summary?.netRevenue || 0)} • Avg Order {formatCurrency(revenueData?.summary?.avgOrderValue || 0)}
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/25">
          +{revenueData?.summary?.growthPercent || 12.4}% WoW
        </span>
      </div>

      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={daily}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="current" name="Current Period ($)" fill="#22D3EE" radius={[6, 6, 0, 0]} />
            <Bar dataKey="previous" name="Previous Period ($)" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {anomalies.map((a) => (
          <div
            key={a.id}
            className={`rounded-xl p-3 border text-xs ${
              a.severity === 'warning'
                ? 'bg-amber-500/10 border-amber-400/30 text-amber-100'
                : 'bg-emerald-500/10 border-emerald-400/30 text-emerald-100'
            }`}
          >
            <div className="flex items-center justify-between font-semibold">
              <span>{a.title}</span>
              <span>{a.impact}</span>
            </div>
            <p className="text-slate-300 mt-1">{a.cause}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CriticalAlertsPanelWidget() {
  const { events, acknowledgeEvent, escalateIncident } = useWebMorph();
  const criticals = events.filter((e) => e.severity === 'critical' || e.severity === 'warning');

  return (
    <div className="h-full flex flex-col space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-display font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            Critical System Alerts & Incident Timeline
          </h3>
          <p className="text-xs text-slate-400">High-severity gateway, database, and infrastructure alerts</p>
        </div>
        <button
          onClick={() => escalateIncident({ title: 'System Health Critical Triage', severity: 'critical' })}
          className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-xs text-rose-200 font-medium transition"
        >
          Escalate Active Alerts
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {criticals.slice(0, 6).map((evt) => (
          <div key={evt.eventId} className="rounded-xl bg-white/[0.04] border border-white/10 p-3.5 flex flex-col justify-between gap-2">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full border ${getSeverityClasses(evt.severity)}`}>
                  {evt.severity} • {evt.category}
                </span>
                <span className="text-[11px] text-slate-400">{formatRelativeTime(evt.timestamp)}</span>
              </div>
              <div className="text-sm font-semibold text-white flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                {evt.title}
              </div>
              <p className="text-xs text-slate-400 mt-1">{evt.description}</p>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-mono text-slate-500">{evt.source}</span>
              <button
                onClick={() => acknowledgeEvent(evt.eventId)}
                disabled={evt.acknowledged}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-violet-500/30 text-xs text-white disabled:opacity-40 transition"
              >
                {evt.acknowledged ? 'Acknowledged' : 'Acknowledge'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
