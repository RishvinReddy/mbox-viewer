import { db } from "@/lib/db";
import { BenchmarkResult } from "../types";
import { ENGINEERING_TARGETS } from "../data/targets";
import { median, percentile, calculatePercentage, calculateAverage } from "./calculations";
import { getValidatedMetricScore } from "./validation";

export function evaluatePass(target: number | undefined, measured: number | null, operator: string | undefined): boolean | null {
  if (target === undefined || measured === null) return null;
  switch (operator) {
    case ">=": return measured >= target;
    case "<=": return measured <= target;
    case ">": return measured > target;
    case "<": return measured < target;
    case "==": return measured === target;
    default: return measured >= target;
  }
}

export async function getAggregatedResults(): Promise<{
  results: BenchmarkResult[];
  overallStatus: "TESTING IN PROGRESS" | "VERIFIED BENCHMARK";
  measuredCorpus: {
    datasetsCount: number;
    recordsCount: number;
    sizeBytes: number;
    participantsCount: number;
  };
}> {
  const results = JSON.parse(JSON.stringify(ENGINEERING_TARGETS)) as BenchmarkResult[];
  
  let datasetsCount = 0;
  let recordsCount = 0;
  let sizeBytes = 0;
  let participantsCount = 0;

  try {
    // 1. Fetch Runs (Automatic Metrics)
    const runs = await db.benchmarkRuns.toArray();
    if (runs && runs.length > 0) {
      datasetsCount = runs.length;
      let totalSuccessful = 0;
      let totalPartial = 0;
      let totalFailed = 0;

      for (const run of runs) {
        recordsCount += run.totalMessages || 0;
        sizeBytes += run.fileSizeBytes || 0;
        totalSuccessful += run.successfulMessages || 0;
        totalPartial += run.partialMessages || 0;
        totalFailed += run.failedMessages || 0;
      }

      const totalMsg = totalSuccessful + totalPartial + totalFailed;
      if (totalMsg > 0) {
        const parsingSuccess = calculatePercentage(totalSuccessful, totalMsg);
        const parseTarget = results.find(r => r.id === "target-parsing-success");
        if (parseTarget) {
          parseTarget.measuredValue = parsingSuccess;
          parseTarget.status = "measured";
          parseTarget.sampleSize = totalMsg;
        }
      }

      // Dataset completion rate
      const completedRuns = runs.filter(r => r.completedAt !== null && r.failedMessages === 0).length;
      const completionRate = calculatePercentage(completedRuns, runs.length);
      const compTarget = results.find(r => r.id === "target-dataset-completion");
      if (compTarget) {
        compTarget.measuredValue = completionRate;
        compTarget.status = "measured";
        compTarget.sampleSize = runs.length;
      }
    }

    // 2. Search Samples (Automatic Metrics)
    const searchSamples = await db.benchmarkSearchSamples.toArray();
    if (searchSamples && searchSamples.length > 0) {
      const durations = searchSamples.map(s => s.durationMs).filter(d => typeof d === "number");
      if (durations.length > 0) {
        const med = median(durations);
        const p95 = percentile(durations, 95);

        const medTarget = results.find(r => r.id === "target-search-median");
        if (medTarget) {
          medTarget.measuredValue = med;
          medTarget.status = "measured";
          medTarget.sampleSize = durations.length;
        }

        const p95Target = results.find(r => r.id === "target-search-p95");
        if (p95Target) {
          p95Target.measuredValue = p95;
          p95Target.status = "measured";
          p95Target.sampleSize = durations.length;
        }
      }
    }

    // 3. Usability Evaluations
    const usability = await db.benchmarkUsability.toArray();
    if (usability && usability.length > 0) {
      const uniqueParticipants = new Set(usability.map(u => u.participantId));
      participantsCount = uniqueParticipants.size;

      const allRatings = usability.flatMap(u => [u.easeOfUse, u.interfaceClarity, u.performance, u.featureUsefulness]);
      if (allRatings.length > 0) {
        const avgRating = calculateAverage(allRatings);
        const ratingTarget = results.find(r => r.id === "target-usability-rating");
        if (ratingTarget) {
          ratingTarget.measuredValue = avgRating;
          ratingTarget.status = "measured";
          ratingTarget.sampleSize = usability.length;
        }
      }
    }

    // 4. Tasks (Usability Task Success)
    const tasks = await db.benchmarkTasks.toArray();
    if (tasks && tasks.length > 0) {
      const completedTasks = tasks.filter(t => t.success === true).length;
      const successRate = calculatePercentage(completedTasks, tasks.length);
      const taskTarget = results.find(r => r.id === "target-task-success");
      if (taskTarget) {
        taskTarget.measuredValue = successRate;
        taskTarget.status = "measured";
        taskTarget.sampleSize = tasks.length;
      }
    }

    // 5. Validated Metrics (Ground Truth)
    const metaVal = await getValidatedMetricScore("metadata");
    if (metaVal.status === "validated" && metaVal.score !== null) {
      const metaTarget = results.find(r => r.id === "target-metadata-accuracy");
      if (metaTarget) {
        metaTarget.measuredValue = metaVal.score;
        metaTarget.status = "validated";
        metaTarget.sampleSize = metaVal.sampleSize;
      }
    }

    const attVal = await getValidatedMetricScore("attachments");
    if (attVal.status === "validated" && attVal.score !== null) {
      const attTarget = results.find(r => r.id === "target-attachment-accuracy");
      if (attTarget) {
        attTarget.measuredValue = attVal.score;
        attTarget.status = "validated";
        attTarget.sampleSize = attVal.sampleSize;
      }
    }

  } catch (err) {
    console.error("Error aggregating benchmark results:", err);
  }

  // Determine overall status: only VERIFIED if all 8 targets have real measurements/validations AND pass
  const allMeasuredOrValidated = results.every(r => r.status === "measured" || r.status === "validated" || r.status === "verified");
  const allPassed = results.every(r => {
    const pass = evaluatePass(r.target, r.measuredValue, r.targetOperator);
    return pass === true;
  });

  const overallStatus = (allMeasuredOrValidated && allPassed && datasetsCount >= 11 && participantsCount >= 15)
    ? "VERIFIED BENCHMARK"
    : "TESTING IN PROGRESS";

  return {
    results,
    overallStatus,
    measuredCorpus: {
      datasetsCount,
      recordsCount,
      sizeBytes,
      participantsCount
    }
  };
}
