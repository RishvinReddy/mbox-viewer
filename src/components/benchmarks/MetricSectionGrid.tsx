import React from 'react';
import { BenchmarkResult, MethodologySection } from '@/lib/benchmarks/types';
import { MetricCard } from './MetricCard';

interface MetricSectionGridProps {
  title: string;
  description: string;
  metrics: BenchmarkResult[];
  methodology?: MethodologySection;
}

export function MetricSectionGrid({ title, description, metrics, methodology }: MetricSectionGridProps) {
  if (!metrics || metrics.length === 0) return null;

  return (
    <div className="max-w-6xl mx-auto px-6 py-6 space-y-4">
      <div className="border-b border-zinc-800 pb-3">
        <h2 className="text-xl font-bold text-zinc-100 font-mono tracking-wide flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" />
          {title.toUpperCase()}
        </h2>
        <p className="text-sm text-zinc-400 mt-1">{description}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((m) => {
          const formulaObj = methodology?.metrics.find((meta) => meta.name.toLowerCase() === m.name.toLowerCase());
          return (
            <MetricCard 
              key={m.id} 
              metric={m} 
              formula={formulaObj?.formula} 
            />
          );
        })}
      </div>
    </div>
  );
}
