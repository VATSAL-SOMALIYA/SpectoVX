import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Maximize2, Minimize2, Sparkles, ThumbsDown, ThumbsUp } from 'lucide-react';
import { useWebMorph } from '../../context/WebMorphContext';

export function AdaptationFeedbackBar() {
  const { workspace, feedbackGivenForIntent, handleFeedback } = useWebMorph();
  const [submitting, setSubmitting] = useState(null);

  if (!workspace?.isAdapted) return null;

  const buttons = [
    { id: 'useful', label: 'Yes, this works', icon: ThumbsUp, tone: 'hover:bg-emerald-500/20 hover:border-emerald-400/50 hover:text-emerald-200' },
    { id: 'more_details', label: 'Show more details', icon: Maximize2, tone: 'hover:bg-cyan-500/20 hover:border-cyan-400/50 hover:text-cyan-200' },
    { id: 'simpler', label: 'Make it simpler', icon: Minimize2, tone: 'hover:bg-violet-500/20 hover:border-violet-400/50 hover:text-violet-200' },
    { id: 'not_wanted', label: 'Not what I wanted', icon: ThumbsDown, tone: 'hover:bg-rose-500/20 hover:border-rose-400/50 hover:text-rose-200' },
  ];

  const onSelect = async (id) => {
    setSubmitting(id);
    await handleFeedback(id);
    setSubmitting(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl px-4 py-3.5 border border-violet-400/25 flex flex-col md:flex-row md:items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-violet-500/20 border border-violet-400/30 flex items-center justify-center text-violet-300 shrink-0">
          {feedbackGivenForIntent ? <Check className="w-4 h-4 text-emerald-400" /> : <Sparkles className="w-4 h-4" />}
        </div>
        <div>
          <p className="text-sm font-medium text-white">
            Is this workspace useful for your task?
          </p>
          <p className="text-xs text-slate-400">
            {feedbackGivenForIntent
              ? 'Preference saved to MongoDB — future adaptations will prioritize your workflow.'
              : 'Your feedback trains WebMorph personalization weights across sessions.'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {buttons.map((btn) => {
          const Icon = btn.icon;
          const isBusy = submitting === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              disabled={Boolean(submitting)}
              onClick={() => onSelect(btn.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200 transition ${btn.tone} disabled:opacity-50`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{isBusy ? 'Saving...' : btn.label}</span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
