import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useWebMorph } from '../../context/WebMorphContext';
import { formatCurrency } from '../../utils/formatters';

const CHART_COLORS = ['#8B5CF6', '#22D3EE', '#3B82F6', '#34D399', '#FBBF24', '#FB7185'];

const tooltipStyle = {
  backgroundColor: 'rgba(16, 21, 43, 0.95)',
  border: '1px solid rgba(139, 92, 246, 0.35)',
  borderRadius: '12px',
  color: '#f8fafc',
  fontSize: '12px',
};

export function TransactionVolumeGraphWidget() {
  const { overview } = useWebMorph();
  const data = overview?.volumeSeries || [];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Transaction Volume & Revenue Flow</h3>
          <p className="text-xs text-slate-400">Real-time throughput across acquiring routes</p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 border border-violet-400/25">
          Live Series
        </span>
      </div>
      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.55} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="succGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="label" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="volume" name="Total TXNs" stroke="#8B5CF6" fill="url(#volGrad)" strokeWidth={2} />
            <Area type="monotone" dataKey="success" name="Succeeded" stroke="#22D3EE" fill="url(#succGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function FailureTrendsWidget() {
  const { overview } = useWebMorph();
  const data = overview?.volumeSeries || [];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Failure Trends</h3>
          <p className="text-xs text-slate-400">Failed count vs failure rate (%) spike tracking</p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/25">
          Anomaly Watch
        </span>
      </div>
      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="label" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="failed" name="Failed TXNs" fill="#FB7185" radius={[6, 6, 0, 0]} />
            <Line type="monotone" dataKey="failureRate" name="Failure %" stroke="#FBBF24" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function ApiResponseTimeWidget() {
  const { overview } = useWebMorph();
  const data = overview?.volumeSeries || [];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-white">API Response Time</h3>
          <p className="text-xs text-slate-400">Gateway round-trip latency (ms)</p>
        </div>
        <span className="text-xs font-semibold text-cyan-300">{overview?.kpis?.avgLatencyMs || 142} ms avg</span>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="latGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#22D3EE" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="label" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area type="monotone" dataKey="avgLatency" name="Avg Latency (ms)" stroke="#22D3EE" fill="url(#latGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function GeographicDistributionWidget() {
  const { overview } = useWebMorph();
  const regions = overview?.geographicDistribution || [];
  const maxRev = Math.max(1, ...regions.map((r) => r.revenue));

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Geographic Distribution</h3>
          <p className="text-xs text-slate-400">Regional settled revenue & failure hotspots</p>
        </div>
      </div>
      <div className="space-y-2.5 flex-1">
        {regions.map((r) => (
          <div key={r.region} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-200 font-medium">{r.region}</span>
              <span className="text-slate-300">
                {formatCurrency(r.revenue)}{' '}
                <span className="text-rose-400 ml-1">({r.failed} err)</span>
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-violet-500"
                style={{ width: `${Math.max(8, (r.revenue / maxRev) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PaymentMethodDistributionWidget() {
  const { overview } = useWebMorph();
  const methods = overview?.paymentMethodDistribution || [];

  return (
    <div className="h-full flex flex-col">
      <div className="mb-2">
        <h3 className="text-sm font-semibold text-white">Payment Methods</h3>
        <p className="text-xs text-slate-400">Share by transaction volume</p>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={methods}
              dataKey="count"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={42}
              outerRadius={68}
              paddingAngle={3}
            >
              {methods.map((m, idx) => (
                <Cell key={m.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-2 mt-1">
        {methods.map((m, idx) => (
          <span key={m.name} className="text-[11px] text-slate-300 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
            {m.name} ({m.count})
          </span>
        ))}
      </div>
    </div>
  );
}

export function ErrorDistributionWidget() {
  const { overview } = useWebMorph();
  const errors = overview?.errorDistribution || [];

  return (
    <div className="h-full flex flex-col">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-white">Error Distribution</h3>
        <p className="text-xs text-slate-400">Failures grouped by subsystem</p>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={errors} layout="vertical" margin={{ left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis type="number" stroke="#64748b" fontSize={11} />
            <YAxis type="category" dataKey="category" stroke="#cbd5e1" fontSize={11} width={88} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="count" name="Failures" fill="#FB7185" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function PerformanceAnalyticsWidget() {
  const { overview } = useWebMorph();
  const data = overview?.volumeSeries || [];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Performance Analytics</h3>
          <p className="text-xs text-slate-400">Throughput correlation vs response latency</p>
        </div>
      </div>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis dataKey="label" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="volume" name="Requests" fill="#3B82F6" radius={[5, 5, 0, 0]} />
            <Line type="monotone" dataKey="avgLatency" name="Latency (ms)" stroke="#A78BFA" strokeWidth={2} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
