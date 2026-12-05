import React from 'react';
import {
  Activity,
  AlertOctagon,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  DollarSign,
  ShieldAlert,
  Users,
  XCircle,
} from 'lucide-react';
import { useWebMorph } from '../../context/WebMorphContext';
import { formatCurrency, formatNumber } from '../../utils/formatters';

function KpiCardShell({ title, value, subtitle, delta, positive = true, icon: Icon, accent = 'violet', badge, onClick }) {
  const accentMap = {
    violet: 'from-violet-500/20 to-indigo-500/10 text-violet-300 border-violet-400/30',
    emerald: 'from-emerald-500/20 to-teal-500/10 text-emerald-300 border-emerald-400/30',
    rose: 'from-rose-500/20 to-pink-500/10 text-rose-300 border-rose-400/30',
    amber: 'from-amber-500/20 to-orange-500/10 text-amber-300 border-amber-400/30',
    cyan: 'from-cyan-500/20 to-blue-500/10 text-cyan-300 border-cyan-400/30',
  };

  return (
    <div
      onClick={onClick}
      className={`h-full flex flex-col justify-between ${onClick ? 'cursor-pointer group' : ''}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</div>
        <div className={`p-2 rounded-xl bg-gradient-to-br border ${accentMap[accent]}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="my-2.5 flex items-baseline gap-2.5">
        <div className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">{value}</div>
        {delta && (
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${
              positive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
            }`}
          >
            {positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {delta}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>{subtitle}</span>
        {badge && <span className="text-[11px] font-medium text-cyan-300">{badge}</span>}
      </div>
    </div>
  );
}

export function TotalTransactionsWidget() {
  const { overview } = useWebMorph();
  const k = overview?.kpis || {};
  return (
    <KpiCardShell
      title="Total Transactions"
      value={formatNumber(k.totalTransactions || 0)}
      delta="+14.2%"
      positive
      subtitle="Processed across all gateways"
      icon={Activity}
      accent="violet"
    />
  );
}

export function SuccessfulTransactionsWidget() {
  const { overview } = useWebMorph();
  const k = overview?.kpis || {};
  return (
    <KpiCardShell
      title="Successful Transactions"
      value={formatNumber(k.successfulTransactions || 0)}
      delta="+9.8%"
      positive
      subtitle="Cleared & settled"
      icon={CheckCircle2}
      accent="emerald"
    />
  );
}

export function FailedTransactionsKpiWidget() {
  const { overview, submitIntent } = useWebMorph();
  const k = overview?.kpis || {};
  return (
    <KpiCardShell
      title="Failed Transactions"
      value={formatNumber(k.failedTransactions || 0)}
      delta={`${k.failureRate || 0}% rate`}
      positive={false}
      subtitle="Click to investigate failures"
      badge="Inspect →"
      icon={XCircle}
      accent="rose"
      onClick={() => submitIntent("Investigate today's failed transactions.")}
    />
  );
}

export function PendingTransactionsKpiWidget() {
  const { overview, submitIntent } = useWebMorph();
  const k = overview?.kpis || {};
  return (
    <KpiCardShell
      title="Pending Transactions"
      value={formatNumber(k.pendingTransactions || 0)}
      delta="SLA watch"
      positive={false}
      subtitle="Awaiting gateway confirmation"
      badge="Resolve →"
      icon={Clock}
      accent="amber"
      onClick={() => submitIntent('Find and resolve pending transactions.')}
    />
  );
}

export function TransactionSuccessRateWidget() {
  const { overview } = useWebMorph();
  const k = overview?.kpis || {};
  const rate = k.successRate ?? 92.4;
  return (
    <div className="h-full flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div className="text-xs font-medium text-slate-400 uppercase tracking-wider">Success Rate</div>
        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          Target 99%
        </span>
      </div>
      <div className="my-2">
        <div className="text-3xl font-display font-bold text-white">{rate}%</div>
        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mt-2">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 via-cyan-400 to-emerald-400 transition-all duration-700"
            style={{ width: `${Math.min(100, rate)}%` }}
          />
        </div>
      </div>
      <div className="text-xs text-slate-400">
        {formatCurrency(k.atRiskRevenue || 0)} currently at risk
      </div>
    </div>
  );
}

export function RevenueOverviewWidget() {
  const { overview, submitIntent } = useWebMorph();
  const k = overview?.kpis || {};
  return (
    <KpiCardShell
      title="Revenue Overview"
      value={formatCurrency(k.totalRevenue || 0)}
      delta="+12.4%"
      positive
      subtitle={`Net settled • ${formatCurrency(k.atRiskRevenue || 0)} at risk`}
      badge="Analyze →"
      icon={DollarSign}
      accent="cyan"
      onClick={() => submitIntent('Analyze revenue performance this week.')}
    />
  );
}

export function ActiveUsersWidget() {
  const { overview } = useWebMorph();
  const k = overview?.kpis || {};
  return (
    <KpiCardShell
      title="Active Users"
      value={formatNumber(k.activeUsers || 1428)}
      delta="+6.1%"
      positive
      subtitle="Live checkout & API sessions"
      icon={Users}
      accent="cyan"
    />
  );
}

export function RiskIndicatorsWidget() {
  const { overview } = useWebMorph();
  const risk = overview?.riskSummary || { highRiskCount: 5, avgRiskScore: 18, blockedVelocityCount: 2, chargebackRiskPercent: 0.42 };
  return (
    <div className="h-full flex flex-col justify-between space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Risk Indicators</span>
        <div className="p-1.5 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <ShieldAlert className="w-4 h-4" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-xl bg-white/[0.04] p-2.5">
          <div className="text-slate-400">High Risk TXNs</div>
          <div className="text-lg font-bold text-rose-400 mt-0.5">{risk.highRiskCount}</div>
        </div>
        <div className="rounded-xl bg-white/[0.04] p-2.5">
          <div className="text-slate-400">Avg Risk Score</div>
          <div className="text-lg font-bold text-cyan-300 mt-0.5">{risk.avgRiskScore}/100</div>
        </div>
        <div className="rounded-xl bg-white/[0.04] p-2.5">
          <div className="text-slate-400">Velocity Blocks</div>
          <div className="text-lg font-bold text-amber-300 mt-0.5">{risk.blockedVelocityCount}</div>
        </div>
        <div className="rounded-xl bg-white/[0.04] p-2.5">
          <div className="text-slate-400">Chargeback Est.</div>
          <div className="text-lg font-bold text-emerald-300 mt-0.5">{risk.chargebackRiskPercent}%</div>
        </div>
      </div>
    </div>
  );
}
