import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Code2,
  Cpu,
  LayoutDashboard,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { useWebMorph } from '../../context/WebMorphContext';
import { WidgetRenderer } from './WidgetRenderer';
import { AdaptationFeedbackBar } from '../feedback/AdaptationFeedbackBar';
import { DashboardSkeletonGrid } from '../ui/Skeletons';
import { AdaptiveCore3D } from '../three/AdaptiveCore3D';

export function AdaptiveWorkspaceCanvas({ showHeroOnDefault = true }) {
  const {
    loadingData,
    isAdapting,
    workspace,
    density,
    canUndo,
    undoAdaptation,
    returnToDashboard,
    overview,
  } = useWebMorph();

  const [showSecondary, setShowSecondary] = useState(true);
  const [showJsonInspector, setShowJsonInspector] = useState(false);

  if (loadingData || !workspace) {
    return <DashboardSkeletonGrid />;
  }

  const isAdapted = workspace.isAdapted;
  const primaryWidgets = workspace.primaryWidgets || [];
  const secondaryWidgets = workspace.secondaryWidgets || [];

  return (
    <div className="space-y-5">
      {/* AI Adaptation Active Banner */}
      <AnimatePresence mode="wait">
        {isAdapted ? (
          <motion.div
            key={`banner-${workspace.intent}`}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="glass-card-highlight rounded-2xl p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500/30 to-cyan-500/20 border border-violet-400/40 flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                      Workspace adapted to:
                    </span>
                    <h2 className="text-lg sm:text-xl font-display font-bold text-white">
                      {workspace.label}
                    </h2>
                    <span
                      className={`text-[10px] uppercase px-2 py-0.5 rounded-full border font-semibold ${
                        workspace.priority === 'critical'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-400/35'
                          : workspace.priority === 'high'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-400/35'
                          : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/35'
                      }`}
                    >
                      {workspace.priority} priority
                    </span>
                    <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-200 border border-violet-400/30">
                      Engine: {workspace.engineSource}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">{workspace.reasoning}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={() => setShowJsonInspector((v) => !v)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition"
                >
                  <Code2 className="w-3.5 h-3.5 text-cyan-300" />
                  {showJsonInspector ? 'Hide JSON' : 'Inspect JSON'}
                </button>
                {canUndo && (
                  <button
                    onClick={undoAdaptation}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition"
                  >
                    <Undo2 className="w-3.5 h-3.5 text-violet-300" />
                    Undo Adaptation
                  </button>
                )}
                <button
                  onClick={returnToDashboard}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:brightness-110 text-xs font-semibold text-white transition shadow"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  Return to Dashboard
                </button>
              </div>
            </div>

            {showJsonInspector && (
              <motion.pre
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="rounded-xl bg-midnight/90 border border-white/10 p-3.5 text-[11px] font-mono text-cyan-200 overflow-x-auto max-h-64"
              >
                {JSON.stringify(
                  {
                    intent: workspace.intent,
                    priority: workspace.priority,
                    layout: workspace.layout,
                    density: workspace.density,
                    device: workspace.device,
                    visibleSections: workspace.visibleSections,
                    secondarySections: workspace.secondarySectionIds,
                    hiddenSections: workspace.hiddenSections,
                    navigation: workspace.navigation,
                    personalizationApplied: workspace.personalizationApplied,
                  },
                  null,
                  2
                )}
              </motion.pre>
            )}
          </motion.div>
        ) : (
          showHeroOnDefault && (
            <motion.div
              key="default-hero"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card rounded-2xl p-5 sm:p-6 relative overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                <div className="lg:col-span-8 space-y-2.5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/30 text-xs font-medium text-violet-200">
                    <Cpu className="w-3.5 h-3.5 text-cyan-300" />
                    Adaptive Interface Engine • {primaryWidgets.length} Active Widgets
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight">
                    Operations Intelligence That{' '}
                    <span className="bg-gradient-to-r from-violet-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
                      Reconfigures Around Your Intent
                    </span>
                  </h1>
                  <p className="text-sm text-slate-300 max-w-2xl">
                    Enter any natural language goal above to morph all 20 telemetry modules, navigation items,
                    and diagnostic tables into a purpose-built workspace in real time.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1 text-xs text-slate-300">
                    <span className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10">
                      System Health: <strong className="text-emerald-300">{overview?.kpis?.systemHealthScore ?? 96.4}%</strong>
                    </span>
                    <span className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10">
                      Failed TXNs: <strong className="text-rose-300">{overview?.kpis?.failedTransactions ?? 0}</strong>
                    </span>
                    <span className="px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10">
                      Pending Queue: <strong className="text-amber-300">{overview?.kpis?.pendingTransactions ?? 0}</strong>
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-4 h-44 sm:h-48 rounded-2xl bg-midnight/60 border border-white/10 overflow-hidden">
                  <AdaptiveCore3D intent={workspace.intent} adapting={isAdapting} />
                </div>
              </div>
            </motion.div>
          )
        )}
      </AnimatePresence>

      {/* Primary Adaptive / Dashboard Grid */}
      <motion.div
        layout
        className={`grid grid-cols-12 ${density === 'compact' ? 'gap-3' : 'gap-4'} ${
          isAdapting ? 'opacity-60 scale-[0.995] transition-all duration-300' : 'transition-all duration-300'
        }`}
      >
        <AnimatePresence mode="popLayout">
          {primaryWidgets.map((widget) => (
            <WidgetRenderer
              key={widget.id}
              widget={widget}
              isAdapted={isAdapted}
              density={density}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Feedback Mechanism after Interface Transformation */}
      <AdaptationFeedbackBar />

      {/* Secondary Section: Other Relevant Information */}
      {isAdapted && secondaryWidgets.length > 0 && (
        <div className="glass-card rounded-2xl p-4 sm:p-5 space-y-4">
          <button
            type="button"
            onClick={() => setShowSecondary((s) => !s)}
            className="w-full flex items-center justify-between text-left"
          >
            <div>
              <h3 className="text-sm font-display font-bold text-slate-200">
                Other relevant information ({secondaryWidgets.length})
              </h3>
              <p className="text-xs text-slate-400">
                Lower-priority telemetry preserved outside your primary focus zone
              </p>
            </div>
            <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">
              {showSecondary ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </div>
          </button>

          {showSecondary && (
            <div className="grid grid-cols-12 gap-4">
              {secondaryWidgets.map((widget) => (
                <WidgetRenderer
                  key={widget.id}
                  widget={widget}
                  isAdapted={false}
                  density="compact"
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
