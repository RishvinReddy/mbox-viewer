import React from 'react';
import { AlertCircle, CheckCircle, Database, Users, FileStack, HardDrive } from 'lucide-react';

interface EvaluationStatusProps {
  overallStatus: "TESTING IN PROGRESS" | "VERIFIED BENCHMARK";
  measuredCorpus: {
    datasetsCount: number;
    recordsCount: number;
    sizeBytes: number;
    participantsCount: number;
  };
}

export function EvaluationStatus({ overallStatus, measuredCorpus }: EvaluationStatusProps) {
  const isVerified = overallStatus === "VERIFIED BENCHMARK";
  const measuredMb = (measuredCorpus.sizeBytes / (1024 * 1024)).toFixed(0);
  const measuredGb = (measuredCorpus.sizeBytes / (1024 * 1024 * 1024)).toFixed(2);
  const displaySize = Number(measuredGb) >= 1 ? `${measuredGb} GB` : `${measuredMb} MB`;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      {/* Main Status Banner */}
      <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg ${
        isVerified 
          ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-100' 
          : 'bg-amber-950/30 border-amber-500/30 text-amber-100'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-xl shrink-0 ${isVerified ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
            {isVerified ? <CheckCircle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
          </div>
          <div>
            <div className="text-xs font-mono tracking-widest uppercase opacity-75">EVALUATION PROTOCOL STATUS</div>
            <div className="text-xl font-bold font-mono tracking-wide">{overallStatus}</div>
            <p className="text-xs sm:text-sm opacity-80 mt-0.5">
              {isVerified 
                ? "All engineering targets and ground-truth validation criteria have been successfully measured and verified."
                : "These values describe the planned benchmark corpus and evaluation methodology. Accuracy and performance results are published after measurement and validation."}
            </p>
          </div>
        </div>
        <div className="shrink-0 px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs font-mono">
          Strict State: {isVerified ? "VERIFIED" : "PLANNED / MEASURED"}
        </div>
      </div>

      {/* Planned vs Measured Corpus Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Planned Corpus */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <span className="text-xs font-mono font-semibold text-indigo-400 tracking-wider uppercase">Planned Evaluation Corpus</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">TARGET METHODOLOGY</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <FileStack className="w-3.5 h-3.5 text-zinc-500" /> MBOX Datasets
              </div>
              <div className="text-2xl font-bold text-zinc-100 font-mono">11</div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Database className="w-3.5 h-3.5 text-zinc-500" /> Email Records
              </div>
              <div className="text-2xl font-bold text-zinc-100 font-mono">48,504</div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <HardDrive className="w-3.5 h-3.5 text-zinc-500" /> Cumulative Size
              </div>
              <div className="text-2xl font-bold text-zinc-100 font-mono">3.56 GB</div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Users className="w-3.5 h-3.5 text-zinc-500" /> Participants
              </div>
              <div className="text-2xl font-bold text-zinc-100 font-mono">15</div>
            </div>
          </div>
          <p className="text-xs text-zinc-500 pt-1">
            Planned across 5 dataset size classes (<span className="text-zinc-400">Tiny</span> to <span className="text-zinc-400">Very Large</span>) strictly bounded below the 1 GB browser Web Worker memory ceiling.
          </p>
        </div>

        {/* Measured So Far */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <span className="text-xs font-mono font-semibold text-emerald-400 tracking-wider uppercase">Measured So Far (Local Runtime)</span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
              measuredCorpus.datasetsCount > 0 
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20' 
                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
            }`}>
              {measuredCorpus.datasetsCount > 0 ? "ACTIVE RUNTIME" : "AWAITING DATA"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <FileStack className="w-3.5 h-3.5 text-zinc-500" /> Tested Datasets
              </div>
              <div className="text-2xl font-bold text-zinc-100 font-mono">{measuredCorpus.datasetsCount}</div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Database className="w-3.5 h-3.5 text-zinc-500" /> Parsed Records
              </div>
              <div className="text-2xl font-bold text-zinc-100 font-mono">{measuredCorpus.recordsCount.toLocaleString()}</div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <HardDrive className="w-3.5 h-3.5 text-zinc-500" /> Ingested Size
              </div>
              <div className="text-2xl font-bold text-zinc-100 font-mono">{displaySize}</div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Users className="w-3.5 h-3.5 text-zinc-500" /> Participants
              </div>
              <div className="text-2xl font-bold text-zinc-100 font-mono">{measuredCorpus.participantsCount}</div>
            </div>
          </div>
          <p className="text-xs text-zinc-500 pt-1">
            Real-time observations aggregated from local browser storage when Benchmark Mode is enabled. No data leaves your local machine.
          </p>
        </div>
      </div>
    </div>
  );
}
