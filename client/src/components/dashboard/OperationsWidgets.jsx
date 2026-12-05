import React from 'react';
import { Activity, AlertTriangle, Check, Cpu, Server } from 'lucide-react';
import { useWebMorph } from '../../context/WebMorphContext';
import { AdaptiveCore3D } from '../three/AdaptiveCore3D';
import { formatRelativeTime, getSeverityClasses } from '../../utils/formatters';

export function SystemHealthWidget() {
  const { overview, workspace, isAdapting } = useWebMorph();
  const score = overview?.kpis?.systemHealthScore ?? 96.4;

  return (
    <div className="h-full flex flex-col sm:flex-row items-center gap-4">
      <div className="w-full sm:w-44 h-40 shrink-0 rounded-2xl bg-midnight/60 border border-white/10 overflow-hidden">
        <AdaptiveCore3D intent={workspace?.intent || 'default_overview'} adapting={isAdapting} />
      </div>
      <div className="flex-1 space-y-2.5 w-full">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            System Health & AI Core
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            {score >= 92 ? 'Optimal' : 'Degraded Watch'}
          </span>
        </div>
        <div className="text-3xl font-display font-bold text-white">{score}%</div>
        <p className="text-xs text-slate-400">
          Neural topology dynamically tracks gateway health, API latency, and active adaptive workspace state.
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
          <div className="rounded-xl bg-white/[0.04] px-3 py-2">
            <span className="text-slate-400 block">Avg Latency</span>
            <span className="font-semibold text-white">{overview?.kpis?.avgLatencyMs || 142} ms</span>
          </div>
          <div className="rounded-xl bg-white/[0.04] px-3 py-2">
            <span className="text-slate-400 block">Active Alerts</span>
            <span className="font-semibold text-rose-300">{overview?.kpis?.criticalAlertsCount || 0} critical</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RecentActivitiesWidget() {
  const { events } = useWebMorph();
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-300" />
          Recent Activities
        </h3>
        <span className="text-[11px] text-slate-400">Live feed</span>
      </div>
      <div className="space-y-2.5 overflow-y-auto max-h-56 pr-1">
        {events.slice(0, 6).map((evt) => (
          <div key={evt.eventId} className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-slate-100 truncate">{evt.title}</span>
              <span className="text-[10px] text-slate-400 shrink-0">{formatRelativeTime(evt.timestamp)}</span>
            </div>
            <p className="text-slate-400 mt-1 line-clamp-1">{evt.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RecentAlertsWidget() {
  const { events, acknowledgeEvent } = useWebMorph();
  const alerts = events.filter((e) => e.severity === 'critical' || e.severity === 'warning').slice(0, 5);

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          Recent Alerts
        </h3>
        <span className="text-xs text-rose-300 font-medium">{alerts.filter((a) => !a.acknowledged).length} unread</span>
      </div>
      <div className="space-y-2 overflow-y-auto max-h-56 pr-1">
        {alerts.map((alert) => (
          <div
            key={alert.eventId}
            className="rounded-xl bg-white/[0.04] border border-white/10 p-2.5 flex items-start justify-between gap-2.5"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full border ${getSeverityClasses(alert.severity)}`}>
                  {alert.severity}
                </span>
                <span className="text-[10px] text-slate-400">{formatRelativeTime(alert.timestamp)}</span>
              </div>
              <div className="text-xs font-medium text-white mt-1 truncate">{alert.title}</div>
            </div>
            <button
              onClick={() => acknowledgeEvent(alert.eventId)}
              disabled={alert.acknowledged}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium shrink-0 transition ${
                alert.acknowledged
                  ? 'bg-emerald-500/10 text-emerald-300 opacity-70'
                  : 'bg-white/10 hover:bg-violet-500/30 text-white'
              }`}
            >
              {alert.acknowledged ? <Check className="w-3.5 h-3.5" /> : 'Ack'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ServerStatusWidget() {
  const { overview } = useWebMorph();
  const nodes = overview?.serverNodes || [];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Server className="w-4 h-4 text-violet-300" />
          Server Status
        </h3>
        <span className="text-xs text-slate-400">{nodes.length} clusters</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {nodes.map((node) => (
          <div key={node.id} className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-cyan-300" />
                {node.id}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] capitalize ${
                  node.status === 'healthy'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : node.status === 'warning'
                    ? 'bg-amber-500/15 text-amber-300'
                    : 'bg-rose-500/15 text-rose-300'
                }`}
              >
                {node.status}
              </span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>CPU {node.cpu}% • Mem {node.memory}%</span>
              <span className="text-cyan-300">{node.latencyMs}ms</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  node.cpu > 70 ? 'bg-rose-400' : 'bg-gradient-to-r from-violet-500 to-cyan-400'
                }`}
                style={{ width: `${node.cpu}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
