import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Code2, Cpu, Sparkles } from 'lucide-react';
import { analyzeIntentApi } from '../services/api';
import { SAMPLE_PROMPTS, useWebMorph } from '../context/WebMorphContext';

export function IntentCentrePage() {
  const { submitIntent, workspace, isAdapting } = useWebMorph();
  const [prompt, setPrompt] = useState("Investigate today's failed transactions.");
  const [previewJson, setPreviewJson] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const navigate = useNavigate();

  const handlePreviewOnly = async () => {
    if (!prompt.trim()) return;
    setAnalyzing(true);
    try {
      const res = await analyzeIntentApi(prompt);
      setPreviewJson(res.data);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleApplyAndMorph = async () => {
    await submitIntent(prompt);
    navigate('/workspace');
  };

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-violet-500/20 text-violet-300 border border-violet-400/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-white">AI Intent Command Centre</h1>
            <p className="text-xs text-slate-400">
              Analyze natural language intent, inspect validated UI JSON schemas, and trigger workspace morphing
            </p>
          </div>
        </div>

        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Tell WebMorph what you want to accomplish..."
          className="w-full rounded-xl bg-midnight/80 border border-white/10 p-3.5 text-sm text-white focus:outline-none focus:border-cyan-400"
        />

        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((s) => (
            <button
              key={s}
              onClick={() => setPrompt(s)}
              className="px-3 py-1 rounded-full bg-white/5 hover:bg-violet-500/20 border border-white/10 text-xs text-slate-300 transition"
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            onClick={handlePreviewOnly}
            disabled={analyzing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium text-white transition"
          >
            <Code2 className="w-4 h-4 text-cyan-300" />
            {analyzing ? 'Analyzing Intent...' : 'Preview Intent JSON'}
          </button>
          <button
            onClick={handleApplyAndMorph}
            disabled={isAdapting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:brightness-110 text-sm font-semibold text-white shadow-glowViolet transition"
          >
            <span>Morph Workspace Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-display font-bold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-300" />
            Structured Intent Output
          </h2>
          <pre className="rounded-xl bg-midnight/90 border border-white/10 p-4 text-xs font-mono text-cyan-200 overflow-x-auto max-h-96">
            {JSON.stringify(previewJson || workspace, null, 2)}
          </pre>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-display font-bold text-white">5 Built-In Adaptive Scenarios</h2>
          <div className="space-y-2.5 text-xs">
            {[
              { title: '1. Failed Transaction Investigation', prompt: "Investigate today's failed transactions." },
              { title: '2. Revenue Performance Analysis', prompt: 'Analyze revenue performance this week.' },
              { title: '3. System Health & Critical Alerts', prompt: 'Show critical system alerts and system health.' },
              { title: '4. Pending Transaction Resolution', prompt: 'Find and resolve pending transactions.' },
              { title: '5. Compact Executive Overview', prompt: 'Give me a compact overview.' },
            ].map((sc) => (
              <div
                key={sc.title}
                onClick={() => {
                  setPrompt(sc.prompt);
                  submitIntent(sc.prompt).then(() => navigate('/workspace'));
                }}
                className="rounded-xl bg-white/[0.04] hover:bg-violet-500/15 border border-white/10 hover:border-violet-400/40 p-3.5 cursor-pointer transition flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold text-white">{sc.title}</div>
                  <div className="text-slate-400 mt-0.5">&ldquo;{sc.prompt}&rdquo;</div>
                </div>
                <ArrowRight className="w-4 h-4 text-cyan-300 shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
