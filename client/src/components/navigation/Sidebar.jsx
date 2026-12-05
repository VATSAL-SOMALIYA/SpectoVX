import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Brain,
  Clock,
  Cpu,
  CreditCard,
  Layers,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { useWebMorph } from '../../context/WebMorphContext';

const STATIC_NAV_ITEMS = [
  { to: '/', label: 'Overview Dashboard', icon: LayoutDashboard },
  { to: '/intent-centre', label: 'AI Intent Command', icon: Sparkles },
  { to: '/workspace', label: 'Adaptive Workspace', icon: Layers },
  { to: '/transactions', label: 'Transaction Monitoring', icon: CreditCard },
  { to: '/root-cause', label: 'Root Cause Analysis', icon: Cpu },
  { to: '/events', label: 'Event Timeline', icon: Clock },
  { to: '/resolution', label: 'Resolution Centre', icon: Wrench },
  { to: '/personalization', label: 'Personalization & Feedback', icon: Brain },
];

const NAV_ROUTE_HINTS = {
  'Failed Transactions': '/transactions?filter=failed',
  'Failure Anomalies': '/transactions?filter=failed',
  'Root Cause': '/root-cause',
  'Error Distribution': '/root-cause',
  'Related Events': '/events',
  'Incident Timeline': '/events',
  Resolution: '/resolution',
  'Pending Queue': '/transactions?filter=pending',
  'Priority Triage': '/resolution',
  'Revenue Overview': '/workspace',
  'Daily Comparison': '/workspace',
  'Payment Methods': '/workspace',
  'Top Regions': '/workspace',
  'System Health': '/events',
  'Critical Alerts': '/events',
  'Server & API': '/workspace',
  'Essential KPIs': '/',
  'Recent Activity': '/events',
};

export function Sidebar({ mobileOpen, onClose }) {
  const { workspace, returnToDashboard, personalization } = useWebMorph();
  const navigate = useNavigate();

  const isAdapted = workspace?.isAdapted;
  const adaptiveLinks = workspace?.navigation || [];

  const content = (
    <div className="flex flex-col h-full bg-[#0B0F21]/95 backdrop-blur-2xl border-r border-white/[0.08] w-[268px]">
      {/* Brand Header */}
      <div className="px-5 py-5 flex items-center justify-between border-b border-white/[0.07]">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-glowViolet">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-display font-extrabold text-base tracking-tight text-white">
              Web<span className="text-cyan-400">Morph</span>
            </div>
            <div className="text-[10px] uppercase tracking-widest text-violet-300/80 font-semibold">
              Intent-Driven UI
            </div>
          </div>
        </div>
        {mobileOpen && (
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg bg-white/5 text-slate-400">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Dynamic Adaptive Navigation Section */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <AnimatePresence mode="popLayout">
          {isAdapted && adaptiveLinks.length > 0 && (
            <motion.div
              key={workspace.intent}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="rounded-2xl bg-gradient-to-b from-violet-500/15 to-cyan-500/5 border border-violet-400/30 p-3 space-y-1.5"
            >
              <div className="flex items-center justify-between px-1.5 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3" />
                  Adapted Focus
                </span>
                <button
                  onClick={returnToDashboard}
                  className="text-[10px] text-slate-300 hover:text-white underline"
                >
                  Reset
                </button>
              </div>
              {adaptiveLinks.map((label, idx) => (
                <motion.button
                  key={label}
                  layout
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  onClick={() => {
                    const target = NAV_ROUTE_HINTS[label] || '/workspace';
                    navigate(target);
                    onClose?.();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-white bg-white/[0.06] hover:bg-violet-500/25 border border-white/5 hover:border-violet-400/40 transition text-left"
                >
                  <span>{label}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Core Platform Sections */}
        <div>
          <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Platform Modules
          </div>
          <nav className="space-y-1">
            {STATIC_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => onClose?.()}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-violet-600/30 to-blue-600/20 text-white border border-violet-400/35 shadow-glowViolet'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer Intelligence Telemetry */}
      <div className="p-3.5 border-t border-white/[0.07]">
        <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-xs space-y-1.5">
          <div className="flex items-center justify-between text-slate-300 font-medium">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Personalization
            </span>
            <span className="text-cyan-300 font-semibold">
              {personalization?.preferences?.totalAdaptations || 0} runs
            </span>
          </div>
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>Preferred Density</span>
            <span className="capitalize text-violet-300">
              {personalization?.preferences?.preferredDensity || 'comfortable'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[268px] shrink-0 h-screen sticky top-0 z-30">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
}
