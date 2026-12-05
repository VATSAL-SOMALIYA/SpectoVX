import React from 'react';
import { Brain, History, MessageSquareHeart, RotateCcw, Sparkles } from 'lucide-react';
import { useWebMorph } from '../context/WebMorphContext';
import { formatRelativeTime } from '../utils/formatters';

export function PersonalizationPage() {
  const { personalization, handleResetPersonalization, submitIntent } = useWebMorph();
  const prefs = personalization?.preferences || {};
  const boosts = Object.entries(prefs.componentBoosts || {}).sort((a, b) => b[1] - a[1]);
  const history = personalization?.recentHistory || [];
  const feedbacks = personalization?.recentFeedback || [];

  return (
    <div className="space-y-5">
      <div className="glass-card-highlight rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-3 rounded-2xl bg-violet-500/20 border border-violet-400/30 text-violet-300">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-white">
              Personalization & Adaptation Memory
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Persisted in MongoDB across browser refreshes. Your interaction history and feedback dynamically
              re-weight future workspace layouts.
            </p>
          </div>
        </div>
        <button
          onClick={handleResetPersonalization}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-xs font-semibold text-rose-200 transition shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Learned Memory
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Total Adaptations</div>
          <div className="text-2xl font-display font-bold text-white mt-1">{prefs.totalAdaptations || 0}</div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Positive Confirmations</div>
          <div className="text-2xl font-display font-bold text-emerald-300 mt-1">{prefs.positiveFeedbackCount || 0}</div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Learned Density</div>
          <div className="text-2xl font-display font-bold text-cyan-300 capitalize mt-1">
            {prefs.preferredDensity || 'comfortable'}
          </div>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <div className="text-xs text-slate-400">Detail Affinity Score</div>
          <div className="text-2xl font-display font-bold text-violet-300 mt-1">
            {prefs.detailPreferenceScore > 0 ? `+${prefs.detailPreferenceScore}` : prefs.detailPreferenceScore || 0}
          </div>
        </div>
      </div>

      {/* Component Boost Weights */}
      <div className="glass-card rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-display font-bold text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-300" />
          Learned Component Priority Weights
        </h2>
        {boosts.length === 0 ? (
          <p className="text-xs text-slate-400">
            No component boosts learned yet. Run an intent prompt and submit feedback to watch weights evolve!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {boosts.map(([compId, score]) => (
              <div key={compId} className="rounded-xl bg-white/[0.04] border border-white/10 p-3 flex items-center justify-between text-xs">
                <span className="font-mono text-slate-200">{compId}</span>
                <span className={`font-bold ${score >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                  {score >= 0 ? `+${Number(score).toFixed(1)}` : Number(score).toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Interaction History */}
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-display font-bold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-violet-300" />
            Interaction History ({history.length})
          </h2>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {history.length === 0 ? (
              <div className="text-xs text-slate-500">No intent commands recorded yet.</div>
            ) : (
              history.map((h) => (
                <div
                  key={h._id}
                  onClick={() => submitIntent(h.prompt)}
                  className="rounded-xl bg-white/[0.03] hover:bg-violet-500/15 border border-white/[0.06] p-3 text-xs cursor-pointer transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-cyan-300">{h.intentLabel}</span>
                    <span className="text-[11px] text-slate-500">{formatRelativeTime(h.timestamp)}</span>
                  </div>
                  <div className="text-slate-300 mt-1">&ldquo;{h.prompt}&rdquo;</div>
                  <div className="text-[10px] text-slate-500 mt-1">
                    Engine: {h.engineSource} • Layout: {h.layout} • Device: {h.screenContext?.device || 'desktop'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Feedback Log */}
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-display font-bold text-white flex items-center gap-2">
            <MessageSquareHeart className="w-4 h-4 text-emerald-300" />
            Feedback Signals ({feedbacks.length})
          </h2>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {feedbacks.length === 0 ? (
              <div className="text-xs text-slate-500">No feedback submitted yet.</div>
            ) : (
              feedbacks.map((f) => (
                <div key={f._id} className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold uppercase text-violet-300">{f.ratingType.replace('_', ' ')}</span>
                    <span className="text-[11px] text-slate-500">{formatRelativeTime(f.timestamp)}</span>
                  </div>
                  <div className="text-slate-300 mt-1">Intent: {f.intent}</div>
                  {f.prompt && <div className="text-slate-400 text-[11px] mt-0.5">&ldquo;{f.prompt}&rdquo;</div>}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
