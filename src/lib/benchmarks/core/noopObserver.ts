import { TaskMeasurementType } from "../types";

export interface IBenchmarkObserver {
  startImport(filename: string, fileSizeBytes: number): void;
  observeParseResult(result: {
    success: boolean;
    isPartial?: boolean;
    attachmentsCount?: number;
    warningsCount?: number;
  }): void;
  completeImport(): Promise<void>;
  recordSearch(durationMs: number, resultCount: number, datasetSize: number, queryType?: string): void;
  recordTask(taskType: TaskMeasurementType, durationMs?: number, success?: boolean): void;
  flush(): Promise<void>;
}

export class NoopBenchmarkObserver implements IBenchmarkObserver {
  startImport(_filename: string, _fileSizeBytes: number): void {}
  observeParseResult(_result: { success: boolean; isPartial?: boolean; attachmentsCount?: number; warningsCount?: number }): void {}
  async completeImport(): Promise<void> {}
  recordSearch(_durationMs: number, _resultCount: number, _datasetSize: number, _queryType?: string): void {}
  recordTask(_taskType: TaskMeasurementType, _durationMs?: number, _success?: boolean): void {}
  async flush(): Promise<void> {}
}

export const noopBenchmarkObserver = new NoopBenchmarkObserver();
