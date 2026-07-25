import React, { useState } from 'react';
import { BenchmarkResult } from '@/lib/benchmarks/types';
import { ChevronDown, ChevronUp, ShieldAlert, CheckCircle2, Clock, HelpCircle } from 'lucide-react';

interface MetricCardProps {
  metric: BenchmarkResult;
  formula?: string;
  details?: Record<string, any>;
}

export function MetricCard({ metric, formula, details }: MetricCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatValue = (val: number | null, unit: string) => {
    if (val === null) return "Pending";
    switch (unit) {
      case "percent": return `${val.toFixed(2)}%`;
      case "ms": return `${Math.round(val)} ms`;
      case "seconds": return `${val.toFixed(2)} sec`;
      case "mbps": return `${val.toFixed(2)} MB/s`;
      case "eps": return `${val.toFixed(1)} emails/s`;
      case "rating": return `${val.toFixed(2)} / 5`;
      default: return String(val);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "verified":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"><CheckCircle2 className="w-3 h-3" /> VERIFIED</span>;
      case "validated":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20"><CheckCircle2 className="w-3 h-3" /> VALIDATED</span>;
      case "measured":
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20"><Clock className="w-3 h-3" /> MEASURED</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-zinc-800 text-zinc-400 border border-zinc-700">PLANNED</span>;
    }
  };

  return (
    <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700/80 transition-all">
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-4 cursor-pointer flex flex-col justify-between h-full space-y-3"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider">{metric.category}</span>
              {metric.isGroundTruth && (
                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20" title="Requires explicit validation against known ground truth">
                  GROUND TRUTH REQUIRED
                </span>
              )}
            </div>
            <h3 className="text-sm font-bold text-zinc-100 mt-1">{metric.name}</h3>
          </div>
          {getStatusBadge(metric.status)}
        </div>

        <p className="text-xs text-zinc-400 line-clamp-2 min-h-[2.25rem]">
          {metric.description || "Engineering target for MBOX Viewer performance and accuracy."}
        </p>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-zinc-800/80 bg-zinc-950/40 p-2.5 rounded-lg font-mono">
          <div>
            <div className="text-[10px] text-zinc-500 uppercase tracking-wider">TARGET</div>
            <div className="text-sm font-bold text-indigo-400">
              {metric.targetOperator || ""} {formatValue(metric.target ?? null, metric.unit)}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-zinc-500 uppercase tracking-wider">MEASURED</div>
            <div className={`text-sm font-bold ${metric.measuredValue !== null ? 'text-zinc-100' : 'text-zinc-500'}`}>
              {formatValue(metric.measuredValue, metric.unit)}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1">
          <span className="inline-flex items-center gap-1">
            <HelpCircle className="w-3 h-3" /> {isExpanded ? "Hide Evidence" : "View Measurement Evidence"}
          </span>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-zinc-400" /> : <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />}
        </div>
      </div>

      {isExpanded && (
        <div className="bg-zinc-950 p-4 border-t border-zinc-800/80 space-y-3 text-xs font-mono">
          <div className="font-semibold text-zinc-300 uppercase tracking-wider border-b border-zinc-800 pb-1.5">
            MEASUREMENT DETAILS &amp; EVIDENCE
          </div>
          
          <div className="space-y-1.5 text-zinc-400">
            <div className="flex justify-between">
              <span className="text-zinc-500">Metric Type:</span>
              <span className="text-zinc-200">{metric.isGroundTruth ? "Validated Forensic Accuracy (Ground Truth)" : "Automated Runtime Observation"}</span>
            </div>
            {formula && (
              <div className="flex justify-between">
                <span className="text-zinc-500">Formula:</span>
                <span className="text-indigo-400">{formula}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-zinc-500">Sample Size:</span>
              <span className="text-zinc-200">{metric.sampleSize ? `${metric.sampleSize.toLocaleString()} records/samples` : "Planned Protocol"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Verification State:</span>
              <span className="text-zinc-200">{metric.status.toUpperCase()}</span>
            </div>
            {details && Object.entries(details).map(([key, value]) => (
              <div key={key} className="flex justify-between">
                <span className="text-zinc-500 capitalize">{key}:</span>
                <span className="text-zinc-200">{String(value)}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 text-[10px] text-zinc-500 bg-zinc-900/60 p-2 rounded border border-zinc-800 font-sans">
            {metric.isGroundTruth 
              ? "Ground-truth metrics require manual or validation-set verification. They cannot be automatically claimed by runtime observation alone."
              : "Automated metrics are observed non-invasively during MBOX ingestion and query execution without altering core application logic."}
          </div>
        </div>
      )}
    </div>
  );
}
