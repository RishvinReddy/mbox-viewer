import { db } from "@/lib/db";
import { SearchBenchmarkSample, TaskMeasurement, TaskMeasurementType } from "../types";
import { IBenchmarkObserver, noopBenchmarkObserver } from "./noopObserver";

function getAnonymousDatasetName(fileSizeBytes: number): string {
  const mb = fileSizeBytes / (1024 * 1024);
  let sizeClass = "Tiny";
  if (mb >= 600) sizeClass = "Very Large";
  else if (mb >= 300) sizeClass = "Large";
  else if (mb >= 100) sizeClass = "Medium";
  else if (mb >= 25) sizeClass = "Small";
  
  const shortId = typeof crypto !== "undefined" && crypto.randomUUID 
    ? crypto.randomUUID().slice(0, 4).toUpperCase() 
    : Math.floor(Math.random() * 8999 + 1000).toString();
  return `DS-${shortId} (${sizeClass}, ${Math.round(mb)} MB)`;
}

export class ActiveBenchmarkObserver implements IBenchmarkObserver {
  private runId: string = "";
  private datasetName: string = "";
  private fileSizeBytes: number = 0;
  private startedAt: number = 0;
  private startPerf: number = 0;
  private firstMessageMs: number | null = null;
  
  private successful: number = 0;
  private partial: number = 0;
  private failed: number = 0;
  private attachmentsDetected: number = 0;
  private attachmentsExtracted: number = 0;
  private warnings: number = 0;

  private searchBuffer: SearchBenchmarkSample[] = [];
  private taskBuffer: TaskMeasurement[] = [];

  constructor() {
    if (typeof window !== "undefined") {
      window.addEventListener("beforeunload", () => {
        this.flush().catch(() => {});
      });
    }
  }

  startImport(_filename: string, fileSizeBytes: number): void {
    this.runId = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `run-${Date.now()}`;
    this.fileSizeBytes = fileSizeBytes;
    this.datasetName = getAnonymousDatasetName(fileSizeBytes);
    this.startedAt = Date.now();
    this.startPerf = typeof performance !== "undefined" ? performance.now() : Date.now();
    this.firstMessageMs = null;

    this.successful = 0;
    this.partial = 0;
    this.failed = 0;
    this.attachmentsDetected = 0;
    this.attachmentsExtracted = 0;
    this.warnings = 0;
  }

  observeParseResult(result: {
    success: boolean;
    isPartial?: boolean;
    attachmentsCount?: number;
    warningsCount?: number;
  }): void {
    if (this.firstMessageMs === null) {
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      this.firstMessageMs = now - this.startPerf;
    }

    if (result.success) {
      if (result.isPartial) {
        this.partial++;
      } else {
        this.successful++;
      }
    } else {
      this.failed++;
    }

    if (result.attachmentsCount) {
      this.attachmentsDetected += result.attachmentsCount;
      this.attachmentsExtracted += result.attachmentsCount;
    }

    if (result.warningsCount) {
      this.warnings += result.warningsCount;
    }
  }

  async completeImport(): Promise<void> {
    if (!this.runId || this.startedAt === 0) return;
    
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const processingTimeMs = now - this.startPerf;
    const totalMessages = this.successful + this.partial + this.failed;
    const seconds = processingTimeMs / 1000;
    const emailsPerSecond = seconds > 0 ? totalMessages / seconds : 0;
    const mbPerSecond = seconds > 0 ? (this.fileSizeBytes / (1024 * 1024)) / seconds : 0;

    try {
      await db.benchmarkRuns.put({
        id: this.runId,
        datasetName: this.datasetName,
        fileSizeBytes: this.fileSizeBytes,
        startedAt: this.startedAt,
        completedAt: Date.now(),
        totalMessages,
        successfulMessages: this.successful,
        partialMessages: this.partial,
        failedMessages: this.failed,
        attachmentsDetected: this.attachmentsDetected,
        attachmentsExtracted: this.attachmentsExtracted,
        timeToFirstMessageMs: this.firstMessageMs,
        processingTimeMs,
        emailsPerSecond: Number(emailsPerSecond.toFixed(2)),
        mbPerSecond: Number(mbPerSecond.toFixed(2)),
        warningsCount: this.warnings
      });
    } catch (err) {
      console.error("Failed to persist import benchmark run:", err);
    }
  }

  recordSearch(durationMs: number, resultCount: number, datasetSize: number, queryType: string = "text_filter"): void {
    const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `search-${Date.now()}-${Math.random()}`;
    this.searchBuffer.push({
      id,
      runId: this.runId || "global",
      queryType,
      durationMs: Number(durationMs.toFixed(2)),
      resultCount,
      datasetSize,
      timestamp: Date.now()
    });

    if (this.searchBuffer.length >= 50) {
      this.flush().catch(() => {});
    }
  }

  recordTask(taskType: TaskMeasurementType, durationMs?: number, success: boolean = true): void {
    const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `task-${Date.now()}-${Math.random()}`;
    this.taskBuffer.push({
      id,
      runId: this.runId || "global",
      taskType,
      timestamp: Date.now(),
      durationMs: durationMs ? Number(durationMs.toFixed(2)) : undefined,
      success
    });

    if (this.taskBuffer.length >= 20) {
      this.flush().catch(() => {});
    }
  }

  async flush(): Promise<void> {
    const searches = [...this.searchBuffer];
    const tasks = [...this.taskBuffer];
    this.searchBuffer = [];
    this.taskBuffer = [];

    try {
      if (searches.length > 0) {
        await db.benchmarkSearchSamples.bulkAdd(searches);
      }
      if (tasks.length > 0) {
        await db.benchmarkTasks.bulkAdd(tasks);
      }
    } catch (err) {
      console.error("Failed to bulk-persist benchmark samples:", err);
    }
  }
}

// Global active observer singleton to share buffer state across components when enabled
export const activeBenchmarkObserver = new ActiveBenchmarkObserver();

export function getBenchmarkObserver(enabled: boolean): IBenchmarkObserver {
  return enabled ? activeBenchmarkObserver : noopBenchmarkObserver;
}
