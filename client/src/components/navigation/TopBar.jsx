import React from 'react';
import { Calendar, Menu, Monitor, RefreshCw, SlidersHorizontal, Smartphone, Tablet, Wifi, WifiOff } from 'lucide-react';
import { useWebMorph } from '../../context/WebMorphContext';
import { AICommandBar } from '../ai/AICommandBar';

export function TopBar({ onOpenMobileNav }) {
  const {
    range,
    setRange,
    density,
    setDensity,
    device,
    socketConnected,
    refreshData,
  } = useWebMorph();

  const ranges = [
    { id: 'today', label: 'Today' },
    { id: '7d', label: 'Last 7 days' },
    { id: '30d', label: 'Last 30 days' },
  ];

  const densities = [
    { id: 'comfortable', label: 'Comfortable' },
    { id: 'compact', label: 'Compact' },
    { id: 'detailed', label: 'Detailed' },
  ];

  const DeviceIcon = device === 'mobile' ? Smartphone : device === 'tablet' ? Tablet : Monitor;

  return (
    <header className="sticky top-0 z-20 bg-[#080B18]/80 backdrop-blur-2xl border-b border-white/[0.07] px-4 sm:px-6 py-3.5 space-y-3">
      {/* Top Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenMobileNav}
            className="lg:hidden p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10"
            aria-label="Open navigation"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs">
            {socketConnected ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300 font-medium hidden sm:inline">Live Stream</span>
              </>
            ) : (
              <>
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-amber-300 font-medium hidden sm:inline">Reconnecting</span>
              </>
            )}
          </div>

          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-400/20 text-xs text-violet-200 capitalize">
            <DeviceIcon className="w-3.5 h-3.5 text-cyan-300" />
            <span>{device} mode</span>
          </div>
        </div>

        {/* Filters & Density */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Time Range Selector */}
          <div className="flex items-center bg-white/[0.04] border border-white/10 rounded-xl p-0.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1 hidden sm:block" />
            {ranges.map((r) => (
              <button
                key={r.id}
                onClick={() => setRange(r.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                  range === r.id
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Density Selector */}
          <div className="hidden md:flex items-center bg-white/[0.04] border border-white/10 rounded-xl p-0.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 ml-2 mr-1" />
            {densities.map((d) => (
              <button
                key={d.id}
                onClick={() => setDensity(d.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                  density === d.id
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <button
            onClick={refreshData}
            title="Refresh telemetry"
            className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Prominent AI Intent Command Bar */}
      <AICommandBar />
    </header>
  );
}
