import { db } from "@/lib/db";
import { BenchmarkValidation } from "../types";
import { calculatePercentage, calculatePrecision, calculateRecall } from "./calculations";

export async function getValidatedMetricScore(metric: BenchmarkValidation["metric"]): Promise<{
  score: number | null;
  status: "planned" | "validated";
  sampleSize: number;
  details?: { tp?: number; fp?: number; fn?: number; correct?: number };
}> {
  try {
    const validations = await db.benchmarkValidations.where("metric").equals(metric).toArray();
    if (!validations || validations.length === 0) {
      return { score: null, status: "planned", sampleSize: 0 };
    }

    // Aggregate across all verification records for this metric
    let totalSample = 0;
    let totalCorrect = 0;
    let totalTp = 0;
    let totalFp = 0;
    let totalFn = 0;

    for (const val of validations) {
      totalSample += val.sampleSize || 0;
      totalCorrect += val.correct || 0;
      totalTp += val.truePositive || 0;
      totalFp += val.falsePositive || 0;
      totalFn += val.falseNegative || 0;
    }

    if (metric === "ioc") {
      const precision = calculatePrecision(totalTp, totalFp);
      return {
        score: precision,
        status: "validated",
        sampleSize: totalSample,
        details: { tp: totalTp, fp: totalFp, fn: totalFn }
      };
    }

    const accuracy = calculatePercentage(totalCorrect, totalSample);
    return {
      score: accuracy,
      status: "validated",
      sampleSize: totalSample,
      details: { correct: totalCorrect }
    };
  } catch (err) {
    console.error("Failed to fetch validated metric:", err);
    return { score: null, status: "planned", sampleSize: 0 };
  }
}
