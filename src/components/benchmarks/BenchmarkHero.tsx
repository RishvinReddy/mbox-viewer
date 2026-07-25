import React from 'react';
import { Activity, ShieldCheck, Cpu, CheckCircle2 } from 'lucide-react';

export function BenchmarkHero() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-zinc-900 via-zinc-950 to-zinc-950 border-b border-zinc-800/80 pt-16 pb-12 px-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono tracking-wider uppercase">
          <Activity className="w-3.5 h-3.5" /> Engineering Evaluation Protocol
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white font-mono">
          MBOX VIEWER <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
            TESTING &amp; EVALUATION
          </span>
        </h1>
        <p className="max-w-3xl text-lg text-zinc-300 leading-relaxed font-light">
          Comprehensive engineering evaluation of parsing accuracy, browser streaming performance, forensic correctness, local-first reliability, and workflow usability across standardized MBOX email archives.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono text-zinc-400 uppercase tracking-wider">Zero-Touch Runtime</div>
              <div className="text-sm font-semibold text-zinc-200">Passive Observational Subsystem</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono text-zinc-400 uppercase tracking-wider">Forensic Correctness</div>
              <div className="text-sm font-semibold text-zinc-200">Ground-Truth Validated Metrics</div>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="p-2.5 rounded-lg bg-purple-500/10 text-purple-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono text-zinc-400 uppercase tracking-wider">Strict Auditability</div>
              <div className="text-sm font-semibold text-zinc-200">Target vs. Measured Transparency</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
