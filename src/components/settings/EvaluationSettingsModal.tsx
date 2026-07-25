import React, { useState } from 'react';
import { useMailVaultStore } from '@/store';
import { db } from '@/lib/db';
import { exportRunsToCsv, downloadCsv } from '@/lib/benchmarks/export/csv';
import { exportAllBenchmarksToJson, downloadJson } from '@/lib/benchmarks/export/json';
import { X, Activity, Shield, Settings as SettingsIcon, Download, ExternalLink, CheckCircle } from 'lucide-react';
import Link from 'next/link';

interface EvaluationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EvaluationSettingsModal({ isOpen, onClose }: EvaluationSettingsModalProps) {
  const { benchmarkMode, setBenchmarkMode } = useMailVaultStore();
  const [activeTab, setActiveTab] = useState<'evaluation' | 'general' | 'privacy'>('evaluation');
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const runs = await db.benchmarkRuns.toArray();
      const csv = exportRunsToCsv(runs);
      downloadCsv(`mbox_benchmark_runs_${new Date().toISOString().slice(0, 10)}.csv`, csv);
    } catch (err) {
      console.error("CSV Export failed:", err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportJson = async () => {
    setIsExporting(true);
    try {
      const [runs, searchSamples, usability, tasks, validations] = await Promise.all([
        db.benchmarkRuns.toArray(),
        db.benchmarkSearchSamples.toArray(),
        db.benchmarkUsability.toArray(),
        db.benchmarkTasks.toArray(),
        db.benchmarkValidations.toArray()
      ]);

      const json = exportAllBenchmarksToJson({
        runs,
        searchSamples,
        usability,
        tasks,
        validations,
        exportedAt: new Date().toISOString()
      });
      downloadJson(`mbox_evaluation_bundle_${new Date().toISOString().slice(0, 10)}.json`, json);
    } catch (err) {
      console.error("JSON Export failed:", err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/50">
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-semibold text-zinc-100">Application Settings</h2>
          </div>
          <button onClick={onClose} className="p-1 text-zinc-400 hover:text-zinc-200 rounded-lg hover:bg-zinc-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-zinc-800 px-6 bg-zinc-950/40">
          <button
            onClick={() => setActiveTab('evaluation')}
            className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'evaluation'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Activity className="w-4 h-4" />
            Testing & Evaluation
          </button>
          <button
            onClick={() => setActiveTab('privacy')}
            className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'privacy'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Shield className="w-4 h-4" />
            Privacy
          </button>
          <button
            onClick={() => setActiveTab('general')}
            className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'general'
                ? 'border-indigo-500 text-indigo-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <SettingsIcon className="w-4 h-4" />
            General
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
          {activeTab === 'evaluation' && (
            <div className="space-y-6">
              <div className="bg-zinc-950 border border-zinc-800/80 rounded-lg p-4 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-zinc-200">Benchmark Mode (Observational Subsystem)</span>
                    {benchmarkMode && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <CheckCircle className="w-3 h-3" /> Active
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-zinc-400">
                    When enabled, MBOX Viewer passively records streaming throughput, memory usage, search query latency, and workflow events. It does not alter email parsing, search results, or forensic analysis.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                  <input
                    type="checkbox"
                    checked={benchmarkMode}
                    onChange={(e) => setBenchmarkMode(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                </label>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-zinc-300 uppercase tracking-wider">Data Export & Audit</h3>
                <p className="text-sm text-zinc-400">
                  Export local benchmark run history and statistical samples for independent verification or academic review. No personally identifying mailbox filenames or search query strings are included.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={handleExportCsv}
                    disabled={isExporting}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium rounded-lg transition-colors border border-zinc-700"
                  >
                    <Download className="w-4 h-4 text-indigo-400" />
                    Export Runs (CSV)
                  </button>
                  <button
                    onClick={handleExportJson}
                    disabled={isExporting}
                    className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium rounded-lg transition-colors border border-zinc-700"
                  >
                    <Download className="w-4 h-4 text-indigo-400" />
                    Export Full Evaluation Bundle (JSON)
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between">
                <span className="text-sm text-zinc-400">View live evaluation protocol and methodology</span>
                <Link
                  href="/benchmarks"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-400 hover:text-indigo-300"
                >
                  Public Benchmarks Portal <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}

          {activeTab === 'privacy' && (
            <div className="space-y-4 text-sm text-zinc-300">
              <h3 className="font-semibold text-zinc-200">Local-First Architecture</h3>
              <p className="text-zinc-400">
                MBOX Viewer operates entirely inside your web browser using HTML5 Web Workers and IndexedDB. Your MBOX files, emails, attachments, and forensic cases never leave your machine or get transmitted to any cloud server.
              </p>
              <p className="text-zinc-400">
                When Benchmark Mode is active, only anonymous dataset sizing metrics and numerical execution timestamps are recorded locally in IndexedDB.
              </p>
            </div>
          )}

          {activeTab === 'general' && (
            <div className="space-y-4 text-sm text-zinc-300">
              <h3 className="font-semibold text-zinc-200">Workspace Configuration</h3>
              <p className="text-zinc-400">
                Current Storage Engine: Dexie (IndexedDB) Schema Version 10.<br />
                Parser Version: Web Worker Pool v3.0.<br />
                Analysis Version: Forensic Engine v2.0.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-800 bg-zinc-950 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm rounded-lg transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
