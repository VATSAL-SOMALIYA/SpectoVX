import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, Command, Loader2, RotateCcw } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { SAMPLE_PROMPTS, useWebMorph } from '../../context/WebMorphContext';

export function AICommandBar({ compact = false }) {
  const {
    submitIntent,
    isAdapting,
    activePrompt,
    workspace,
    commandInputRef,
    returnToDashboard,
  } = useWebMorph();

  const [input, setInput] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const target = input.trim();
    if (!target) return;
    await submitIntent(target);
    // If the user is on a static subpage (like /personalization), morphing brings them to the live canvas
    if (location.pathname !== '/' && location.pathname !== '/workspace') {
      navigate('/');
    }
  };

  const handleSampleClick = async (sample) => {
    setInput(sample);
    await submitIntent(sample);
    if (location.pathname !== '/' && location.pathname !== '/workspace') {
      navigate('/');
    }
  };

  return (
    <div className="w-full space-y-2.5">
      <form onSubmit={handleSubmit} className="relative group">
        <div className="glass-input rounded-2xl p-1.5 pl-4 flex items-center gap-3 relative overflow-hidden transition-all duration-300">
          {/* Scanning shimmer during AI Intent Processing */}
          <AnimatePresence>
            {isAdapting && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 pointer-events-none overflow-hidden"
              >
                <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent animate-scan" />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500/25 to-cyan-500/25 border border-violet-400/30 shrink-0">
            {isAdapting ? (
              <Loader2 className="w-4 h-4 text-cyan-300 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 text-violet-300" />
            )}
          </div>

          <input
            ref={commandInputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tell WebMorph what you want to accomplish..."
            className="w-full bg-transparent text-sm sm:text-base text-white placeholder-slate-400 focus:outline-none py-1.5"
          />

          <div className="hidden md:flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-400 shrink-0">
            <Command className="w-3 h-3" />
            <span>K</span>
          </div>

          {workspace?.isAdapted && (
            <button
              type="button"
              onClick={() => {
                setInput('');
                returnToDashboard();
              }}
              title="Reset to default 20-widget dashboard"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 transition shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}

          <button
            type="submit"
            disabled={isAdapting || !input.trim()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 hover:brightness-110 text-white text-xs sm:text-sm font-semibold shadow-glowViolet transition disabled:opacity-50 shrink-0"
          >
            <span>{isAdapting ? 'Morphing...' : 'Morph UI'}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>

      {!compact && (
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 mr-1 font-medium">Try an example:</span>
          {SAMPLE_PROMPTS.map((sample) => {
            const isCurrent = activePrompt === sample;
            return (
              <button
                key={sample}
                type="button"
                onClick={() => handleSampleClick(sample)}
                disabled={isAdapting}
                className={`px-2.5 py-1 rounded-full border transition text-left ${
                  isCurrent
                    ? 'bg-violet-500/25 border-violet-400/50 text-violet-200'
                    : 'bg-white/[0.04] hover:bg-violet-500/15 border-white/10 hover:border-violet-400/30 text-slate-300 hover:text-white'
                }`}
              >
                {sample}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
