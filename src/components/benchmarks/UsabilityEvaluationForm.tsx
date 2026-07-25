"use client";

import React, { useState } from 'react';
import { db } from '@/lib/db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Users, CheckCircle2, Star, Send, ArrowLeft, Activity, HelpCircle } from 'lucide-react';
import Link from 'next/link';

export function UsabilityEvaluationForm() {
  const [participantId, setParticipantId] = useState("P01");
  const [easeOfUse, setEaseOfUse] = useState(4);
  const [interfaceClarity, setInterfaceClarity] = useState(4);
  const [performance, setPerformance] = useState(5);
  const [featureUsefulness, setFeatureUsefulness] = useState(5);
  const [recommend, setRecommend] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const pastEvaluations = useLiveQuery(() => db.benchmarkUsability.orderBy('submittedAt').reverse().toArray(), []) || [];
  const tasks = useLiveQuery(() => db.benchmarkTasks.toArray(), []) || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const id = `usability-${participantId}-${Date.now()}`;
      await db.benchmarkUsability.put({
        id,
        participantId,
        easeOfUse,
        interfaceClarity,
        performance,
        featureUsefulness,
        recommend,
        feedback: feedback.trim() || undefined,
        submittedAt: Date.now()
      });
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 4000);
      setFeedback("");
    } catch (err) {
      console.error("Failed to submit usability evaluation:", err);
      setError("Failed to save evaluation locally. Please try again.");
    }
  };

  const renderLikertSelector = (label: string, desc: string, value: number, onChange: (val: number) => void) => (
    <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
      <div className="flex justify-between items-start">
        <div>
          <div className="text-sm font-bold text-zinc-100 font-mono">{label}</div>
          <div className="text-xs text-zinc-400">{desc}</div>
        </div>
        <div className="flex items-center gap-1 font-mono text-sm font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20">
          <Star className="w-3.5 h-3.5 fill-indigo-400" /> {value} / 5
        </div>
      </div>
      <div className="grid grid-cols-5 gap-2 pt-2">
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onChange(num)}
            className={`py-2 rounded-lg font-mono text-xs font-bold transition-all border ${
              value === num
                ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/20 scale-[1.02]"
                : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200"
            }`}
          >
            {num}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-[10px] font-mono text-zinc-500 pt-0.5">
        <span>1: Very Difficult / Poor</span>
        <span>5: Excellent / Seamless</span>
      </div>
    </div>
  );

  return (
    <div className="h-screen overflow-y-auto overflow-x-hidden bg-zinc-950 text-zinc-100 font-mono pb-20 selection:bg-indigo-500/30 selection:text-indigo-300">
      {/* Header */}
      <div className="bg-zinc-900 border-b border-zinc-800 px-6 py-4 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md bg-zinc-900/80">
        <div className="flex items-center gap-4">
          <Link
            href="/benchmarks"
            className="inline-flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white transition-colors bg-zinc-800/80 px-3 py-1.5 rounded-lg border border-zinc-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Benchmarks Portal
          </Link>
          <span className="text-xs font-mono font-bold tracking-widest text-indigo-400 uppercase hidden sm:inline">
            &gt;_ MBOX_VIEWER // USABILITY_STUDY_PORTAL
          </span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Intro */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono tracking-wider uppercase">
            <Users className="w-3.5 h-3.5" /> Controlled Usability Protocol
          </div>
          <h1 className="text-3xl font-extrabold text-white font-mono tracking-tight">
            Participant Evaluation &amp; Likert Feedback
          </h1>
          <p className="text-sm text-zinc-400 leading-relaxed max-w-2xl font-sans">
            Please complete this anonymous evaluation after performing standard forensic investigation tasks (MBOX import, keyword search, header inspection, and evidence tagging). All responses are stored locally in your browser database for benchmark aggregation.
          </p>
        </div>

        {/* Study Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="text-[10px] text-zinc-500 font-mono uppercase">PARTICIPANTS RECORDED</div>
            <div className="text-2xl font-bold text-zinc-100 font-mono mt-1">{pastEvaluations.length} / 15</div>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
            <div className="text-[10px] text-zinc-500 font-mono uppercase">WORKFLOW TASKS LOGGED</div>
            <div className="text-2xl font-bold text-zinc-100 font-mono mt-1">{tasks.length}</div>
          </div>
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 col-span-2 sm:col-span-1">
            <div className="text-[10px] text-zinc-500 font-mono uppercase">STUDY TARGET</div>
            <div className="text-sm font-bold text-indigo-400 font-mono mt-1.5">≥ 4.0 / 5.0 Mean Rating</div>
          </div>
        </div>

        {submitted ? (
          <div className="p-6 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-200 flex items-center gap-4 animate-in fade-in zoom-in-95">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
            <div>
              <h3 className="font-bold text-base font-mono">Evaluation Recorded Successfully</h3>
              <p className="text-xs text-emerald-300/80 mt-0.5">
                Thank you, {participantId}. Your Likert ratings and feedback have been added to the local benchmark database and aggregated into the public evaluation report.
              </p>
            </div>
          </div>
        ) : null}

        {error && (
          <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-xs font-mono">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="border-b border-zinc-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <label className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider block">Select Anonymous Participant ID</label>
              <p className="text-xs text-zinc-400 mt-0.5 font-sans">Choose your assigned study ID from P01 through P15.</p>
            </div>
            <select
              value={participantId}
              onChange={(e) => setParticipantId(e.target.value)}
              className="bg-zinc-950 border border-zinc-700 rounded-xl px-4 py-2 font-mono text-sm text-zinc-100 focus:outline-none focus:border-indigo-500 font-bold"
            >
              {Array.from({ length: 15 }, (_, i) => `P${String(i + 1).padStart(2, '0')}`).map((id) => (
                <option key={id} value={id}>{id} (Anonymous Study Participant)</option>
              ))}
            </select>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider">Likert Dimensions (1 to 5 Scale)</h3>
            {renderLikertSelector("Ease of Use", "How intuitive and ergonomic was the overall investigation workflow?", easeOfUse, setEaseOfUse)}
            {renderLikertSelector("Interface Clarity", "How clear and readable were the typography, headers, and metadata layouts?", interfaceClarity, setInterfaceClarity)}
            {renderLikertSelector("Performance Satisfaction", "How responsive did MBOX parsing and keyword search execution feel?", performance, setPerformance)}
            {renderLikertSelector("Feature Usefulness", "How valuable are the timeline, IOC extraction, and authentication tools?", featureUsefulness, setFeatureUsefulness)}
          </div>

          <div className="pt-2 border-t border-zinc-800/80 space-y-3">
            <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <div>
                <div className="text-sm font-bold text-zinc-100 font-mono">Forensic Recommendation</div>
                <div className="text-xs text-zinc-400 font-sans">Would you recommend MBOX Viewer to colleagues for digital forensic investigation?</div>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setRecommend(true)}
                  className={`px-4 py-2 rounded-lg font-bold transition-all border ${
                    recommend 
                      ? "bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-500/20" 
                      : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700"
                  }`}
                >
                  YES
                </button>
                <button
                  type="button"
                  onClick={() => setRecommend(false)}
                  className={`px-4 py-2 rounded-lg font-bold transition-all border ${
                    !recommend 
                      ? "bg-red-600 text-white border-red-500 shadow-md shadow-red-500/20" 
                      : "bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700"
                  }`}
                >
                  NO
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider block">
              Qualitative Feedback &amp; Observations (Optional)
            </label>
            <textarea
              rows={3}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Note any workflow bottlenecks, unexpected UI behaviors, or feature suggestions..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs font-mono text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-mono text-xs font-bold tracking-wider uppercase transition-all shadow-lg shadow-indigo-500/20"
            >
              <Send className="w-4 h-4" /> Submit Usability Evaluation
            </button>
          </div>
        </form>

        {/* Recorded Log */}
        {pastEvaluations.length > 0 && (
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider">
              Recorded Study Evaluations ({pastEvaluations.length})
            </h3>
            <div className="divide-y divide-zinc-800/80">
              {pastEvaluations.map((ev) => (
                <div key={ev.id} className="py-3 flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-indigo-400">{ev.participantId}</span>
                    <span className="text-zinc-500">|</span>
                    <span className="text-zinc-300">Avg Rating: {((ev.easeOfUse + ev.interfaceClarity + ev.performance + ev.featureUsefulness) / 4).toFixed(2)} / 5</span>
                    {ev.recommend ? (
                      <span className="text-emerald-400 text-[10px] bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">RECOMMENDED</span>
                    ) : (
                      <span className="text-red-400 text-[10px] bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">NOT RECOMMENDED</span>
                    )}
                  </div>
                  <span className="text-zinc-600 text-[10px]">
                    {new Date(ev.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
