import React from 'react';
import { PLANNED_DATASETS } from '@/lib/benchmarks/data/methodology';
import { Database, FileStack, Paperclip, HardDrive } from 'lucide-react';

export function DatasetTable() {
  const getSizeBadge = (sizeClass: string) => {
    switch (sizeClass) {
      case "Tiny": return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-zinc-800 text-zinc-300 border border-zinc-700">TINY</span>;
      case "Small": return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">SMALL</span>;
      case "Medium": return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">MEDIUM</span>;
      case "Large": return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">LARGE</span>;
      case "Very Large": return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-pink-500/10 text-pink-400 border border-pink-500/20">VERY LARGE</span>;
      default: return <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-zinc-800 text-zinc-300">UNKNOWN</span>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-4">
      <div className="border-b border-zinc-800 pb-3 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 font-mono tracking-wide flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
            STANDARDIZED EVALUATION CORPUS (11 DATASETS)
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Planned dataset sizing and record counts across 5 memory classes (<span className="text-zinc-300">Tiny</span> to <span className="text-zinc-300">&lt; 1 GB Very Large</span>).
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-zinc-500 bg-zinc-900/80 px-3 py-1.5 rounded-lg border border-zinc-800">
          <HardDrive className="w-3.5 h-3.5 text-indigo-400" /> STRICT LIMIT: &lt; 1.00 GB
        </div>
      </div>

      <div className="bg-zinc-900/80 border border-zinc-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm font-mono">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400 text-xs uppercase tracking-wider">
                <th className="p-4">Dataset ID / Name</th>
                <th className="p-4">Size Class</th>
                <th className="p-4">Size (MB)</th>
                <th className="p-4">Planned Records</th>
                <th className="p-4">Attachments</th>
                <th className="p-4 font-sans font-normal">Methodological Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
              {PLANNED_DATASETS.map((ds) => (
                <tr key={ds.id} className="hover:bg-zinc-800/40 transition-colors">
                  <td className="p-4 font-bold text-zinc-100 whitespace-nowrap flex items-center gap-2">
                    <FileStack className="w-4 h-4 text-indigo-400 shrink-0" />
                    {ds.name}
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    {getSizeBadge(ds.sizeClass)}
                  </td>
                  <td className="p-4 text-indigo-400 font-semibold whitespace-nowrap">
                    {ds.sizeRangeMb}
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-zinc-500" />
                      {ds.plannedMessages.toLocaleString()}
                    </span>
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5 text-zinc-500" />
                      {ds.plannedAttachments.toLocaleString()}
                    </span>
                  </td>
                  <td className="p-4 text-xs font-sans text-zinc-400 max-w-xs sm:max-w-md">
                    {ds.description}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-zinc-950/80 border-t border-zinc-800 font-bold text-zinc-100">
                <td className="p-4" colSpan={2}>CUMULATIVE PLANNED CORPUS</td>
                <td className="p-4 text-indigo-400">3,561 MB (~3.56 GB)</td>
                <td className="p-4">48,504 Records</td>
                <td className="p-4">12,504 Payload Blobs</td>
                <td className="p-4 text-xs font-sans font-normal text-zinc-500">100% Client-Side Ingestion</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
