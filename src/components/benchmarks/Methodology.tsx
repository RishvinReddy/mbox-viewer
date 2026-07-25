import React from 'react';
import { METHODOLOGY_SECTIONS } from '@/lib/benchmarks/data/methodology';
import { BookOpen, Calculator, ShieldCheck, Terminal } from 'lucide-react';

export function Methodology() {
  const methodSection = METHODOLOGY_SECTIONS.find(s => s.id === "methodology");
  const accuracySection = METHODOLOGY_SECTIONS.find(s => s.id === "accuracy");
  const performanceSection = METHODOLOGY_SECTIONS.find(s => s.id === "performance");

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="border-b border-zinc-800 pb-3">
        <h2 className="text-xl font-bold text-zinc-100 font-mono tracking-wide flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-purple-500 inline-block" />
          EVALUATION PROTOCOL &amp; MATHEMATICAL METHODOLOGY
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Academic definitions and exact formulas governing statistical aggregation, percentile latency calculations, and verification criteria.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Mathematical Formulas */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Calculator className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-zinc-100 font-mono uppercase">Statistical Formulas</h3>
          </div>
          <div className="space-y-4 font-mono text-xs">
            {methodSection?.metrics.map((m, i) => (
              <div key={i} className="p-3 rounded-lg bg-zinc-950/60 border border-zinc-800/80 space-y-1.5">
                <div className="font-bold text-zinc-200 flex justify-between">
                  <span>{m.name}</span>
                  <span className="text-indigo-400 font-normal">{m.formula || ""}</span>
                </div>
                <p className="text-zinc-400 font-sans text-xs">{m.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Protocol Principles */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Terminal className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-zinc-100 font-mono uppercase">Observational Protocol</h3>
          </div>
          <div className="space-y-4 text-xs sm:text-sm text-zinc-300">
            <div className="space-y-1">
              <h4 className="font-semibold text-zinc-100 flex items-center gap-1.5 font-mono">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Zero Core Execution Impact
              </h4>
              <p className="text-zinc-400">
                Benchmarking observers exist strictly outside hot parsing loops and search indexing pathways. When Benchmark Mode is disabled, a null-object observer (<code className="text-indigo-300 font-mono bg-zinc-950 px-1 py-0.5 rounded">NoopBenchmarkObserver</code>) intercepts calls with zero CPU cycles or IndexedDB writes.
              </p>
            </div>

            <div className="space-y-1">
              <h4 className="font-semibold text-zinc-100 flex items-center gap-1.5 font-mono">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Search Latency Buffering
              </h4>
              <p className="text-zinc-400">
                To prevent database write lock contention during keystroke debouncing, query timing samples are accumulated in an in-memory ring buffer (<code className="text-indigo-300 font-mono bg-zinc-950 px-1 py-0.5 rounded">SearchBenchmarkBuffer</code>) and bulk-added in coarse checkpoints of 50 samples or on clean session teardown.
              </p>
            </div>

            <div className="space-y-1">
              <h4 className="font-semibold text-zinc-100 flex items-center gap-1.5 font-mono">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Anonymous Dataset Attribution
              </h4>
              <p className="text-zinc-400">
                No personal mailbox filenames, email subjects, sender/recipient addresses, or attachment content hashes are ever written to benchmark export tables. Datasets are attributed strictly by anonymized IDs and byte size classes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
