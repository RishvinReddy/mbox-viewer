"use client";

import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { getAggregatedResults } from '@/lib/benchmarks/statistics/aggregation';
import { BenchmarkResult } from '@/lib/benchmarks/types';
import { METHODOLOGY_SECTIONS } from '@/lib/benchmarks/data/methodology';
import { BenchmarkHero } from './BenchmarkHero';
import { EvaluationStatus } from './EvaluationStatus';
import { MetricSectionGrid } from './MetricSectionGrid';
import { DatasetTable } from './DatasetTable';
import { Methodology } from './Methodology';
import { Activity, Cpu, ShieldCheck, CheckCircle2, Users, FileStack, BookOpen, ExternalLink, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export function BenchmarkDashboard() {
  const router = useRouter();
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  const [overallStatus, setOverallStatus] = useState<"TESTING IN PROGRESS" | "VERIFIED BENCHMARK">("TESTING IN PROGRESS");
  const [measuredCorpus, setMeasuredCorpus] = useState({
    datasetsCount: 0,
    recordsCount: 0,
    sizeBytes: 0,
    participantsCount: 0
  });
  const [activeTab, setActiveTab] = useState<"all" | "accuracy" | "performance" | "forensics" | "reliability" | "usability" | "datasets" | "methodology">("all");

  // Watch for local DB changes to trigger live re-aggregation
  const runsCount = useLiveQuery(() => db.benchmarkRuns.count(), []) || 0;
  const searchCount = useLiveQuery(() => db.benchmarkSearchSamples.count(), []) || 0;
  const usabilityCount = useLiveQuery(() => db.benchmarkUsability.count(), []) || 0;
  const tasksCount = useLiveQuery(() => db.benchmarkTasks.count(), []) || 0;
  const valCount = useLiveQuery(() => db.benchmarkValidations.count(), []) || 0;

  useEffect(() => {
    let isMounted = true;
    getAggregatedResults().then(data => {
      if (isMounted) {
        setResults(data.results);
        setOverallStatus(data.overallStatus);
        setMeasuredCorpus(data.measuredCorpus);
      }
    }).catch(err => console.error("Error refreshing benchmark dashboard:", err));

    return () => { isMounted = false; };
  }, [runsCount, searchCount, usabilityCount, tasksCount, valCount]);

  const filterMetrics = (cat: string) => {
    if (cat === "all") return results;
    return results.filter(r => r.category === cat);
  };

  return (
    <div className="h-screen overflow-y-auto overflow-x-hidden bg-zinc-950 text-zinc-100 font-mono pb-20 selection:bg-indigo-500/30 selection:text-indigo-300">
      {/* Top Bar */}
      <div className="bg-zinc-900 border-b border-zinc-800 px-6 py-3 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md bg-zinc-900/80">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white transition-colors bg-zinc-800/80 px-3 py-1.5 rounded-lg border border-zinc-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Workspace
          </button>
          <span className="text-xs font-mono font-bold tracking-widest text-indigo-400 uppercase hidden sm:inline">
            &gt;_ MBOX_VIEWER // EVALUATION_PORTAL
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/benchmarks/usability"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-semibold transition-colors"
          >
            <Users className="w-3.5 h-3.5" /> Participant Study Portal
          </Link>
        </div>
      </div>

      <BenchmarkHero />
      <EvaluationStatus overallStatus={overallStatus} measuredCorpus={measuredCorpus} />

      {/* Navigation Tabs */}
      <div className="max-w-6xl mx-auto px-6 pt-4 sticky top-12 z-30 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800">
        <div className="flex items-center gap-2 overflow-x-auto pb-3 custom-scrollbar text-xs font-mono uppercase tracking-wider">
          {[
            { id: "all", label: "All Metrics", icon: Activity },
            { id: "accuracy", label: "Accuracy", icon: ShieldCheck },
            { id: "performance", label: "Performance", icon: Cpu },
            { id: "forensics", label: "Forensics", icon: CheckCircle2 },
            { id: "reliability", label: "Reliability", icon: Activity },
            { id: "usability", label: "Usability", icon: Users },
            { id: "datasets", label: "11 Datasets", icon: FileStack },
            { id: "methodology", label: "Methodology", icon: BookOpen },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold whitespace-nowrap transition-all border ${
                  isActive 
                    ? "bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-500/20" 
                    : "bg-zinc-900/60 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:bg-zinc-800"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Display */}
      <div className="pt-4">
        {(activeTab === "all" || activeTab === "accuracy") && (
          <MetricSectionGrid 
            title="Parsing &amp; Metadata Accuracy" 
            description="Evaluation of envelope boundary separation, RFC822 header extraction, and MIME payload decoding accuracy." 
            metrics={filterMetrics("parsing").concat(filterMetrics("metadata")).concat(filterMetrics("attachments"))} 
            methodology={METHODOLOGY_SECTIONS.find(s => s.id === "accuracy")}
          />
        )}

        {(activeTab === "all" || activeTab === "performance") && (
          <MetricSectionGrid 
            title="Browser Streaming &amp; Search Performance" 
            description="Measurement of Web Worker streaming throughput, database ingestion, and keyword search execution latency." 
            metrics={filterMetrics("performance").concat(filterMetrics("search"))} 
            methodology={METHODOLOGY_SECTIONS.find(s => s.id === "performance")}
          />
        )}

        {(activeTab === "all" || activeTab === "forensics") && (
          <MetricSectionGrid 
            title="Forensic Analysis &amp; Indicator Correctness" 
            description="Verification of automated SPF/DKIM/DMARC authentication extraction, IOC extraction precision/recall, and thread reconstruction." 
            metrics={filterMetrics("forensics")} 
            methodology={METHODOLOGY_SECTIONS.find(s => s.id === "forensics")}
          />
        )}

        {(activeTab === "all" || activeTab === "reliability") && (
          <MetricSectionGrid 
            title="Local-First Storage &amp; Memory Reliability" 
            description="Assessment of archive completion rate without OOM exceptions or worker deadlock below the 1 GB boundary." 
            metrics={filterMetrics("reliability")} 
            methodology={METHODOLOGY_SECTIONS.find(s => s.id === "reliability")}
          />
        )}

        {(activeTab === "all" || activeTab === "usability") && (
          <MetricSectionGrid 
            title="User Workflow &amp; Interface Usability" 
            description="Structured evaluation of task completion success rates and Likert ratings across 15 study participants." 
            metrics={filterMetrics("usability")} 
            methodology={METHODOLOGY_SECTIONS.find(s => s.id === "usability")}
          />
        )}

        {(activeTab === "all" || activeTab === "datasets") && (
          <DatasetTable />
        )}

        {(activeTab === "all" || activeTab === "methodology") && (
          <Methodology />
        )}
      </div>

      {/* Footer Banner */}
      <div className="max-w-6xl mx-auto px-6 pt-12">
        <div className="p-6 rounded-2xl bg-gradient-to-r from-zinc-900 via-zinc-900 to-indigo-950/40 border border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white font-mono">Conducting an evaluation study?</h3>
            <p className="text-xs text-zinc-400 mt-1">
              Participants can use the dedicated Usability Study Portal to record task measurements and Likert evaluations anonymously.
            </p>
          </div>
          <Link
            href="/benchmarks/usability"
            className="px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-mono text-xs font-bold hover:bg-zinc-200 transition-colors whitespace-nowrap"
          >
            Open Usability Portal &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
