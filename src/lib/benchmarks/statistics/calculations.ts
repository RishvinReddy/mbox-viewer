export function median(values: number[]): number {
  if (!values || values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function percentile(values: number[], p: number): number {
  if (!values || values.length === 0) return 0;
  if (p <= 0) return Math.min(...values);
  if (p >= 100) return Math.max(...values);
  
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, index)];
}

export function calculatePercentage(part: number, total: number): number {
  if (!total || total <= 0) return 0;
  const pct = (part / total) * 100;
  return Number(pct.toFixed(2));
}

export function calculatePrecision(tp: number, fp: number): number {
  const denominator = tp + fp;
  if (denominator <= 0) return 0;
  return Number(((tp / denominator) * 100).toFixed(2));
}

export function calculateRecall(tp: number, fn: number): number {
  const denominator = tp + fn;
  if (denominator <= 0) return 0;
  return Number(((tp / denominator) * 100).toFixed(2));
}

export function calculateAverage(values: number[]): number {
  if (!values || values.length === 0) return 0;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Number((sum / values.length).toFixed(2));
}

export function calculateThroughput(count: number, durationMs: number): number {
  if (!durationMs || durationMs <= 0) return 0;
  const seconds = durationMs / 1000;
  return Number((count / seconds).toFixed(2));
}
