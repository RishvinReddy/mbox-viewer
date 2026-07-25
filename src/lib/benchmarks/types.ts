export type BenchmarkStatus = "planned" | "measured" | "validated" | "verified";

export type MetricCategory =
  | "parsing"
  | "metadata"
  | "attachments"
  | "performance"
  | "search"
  | "forensics"
  | "reliability"
  | "usability";

export type MetricUnit = "percent" | "ms" | "seconds" | "mbps" | "eps" | "rating" | "count";

export interface BenchmarkResult {
  id: string;
  name: string;
  category: MetricCategory;
  unit: MetricUnit;
  target?: number;
  targetOperator?: ">=" | "<=" | "<" | ">" | "==";
  measuredValue: number | null;
  sampleSize?: number;
  status: BenchmarkStatus;
  isGroundTruth: boolean;
  description?: string;
}

export interface ImportBenchmark {
  id: string;
  datasetName: string;
  fileSizeBytes: number;
  startedAt: number;
  completedAt: number | null;
  totalMessages: number;
  successfulMessages: number;
  partialMessages: number;
  failedMessages: number;
  attachmentsDetected: number;
  attachmentsExtracted: number;
  timeToFirstMessageMs: number | null;
  processingTimeMs: number | null;
  emailsPerSecond: number | null;
  mbPerSecond: number | null;
  warningsCount: number;
}

export interface SearchBenchmarkSample {
  id: string;
  runId: string;
  queryType: string;
  durationMs: number;
  resultCount: number;
  datasetSize: number;
  timestamp: number;
}

export interface UsabilityEvaluation {
  id: string;
  participantId: string;
  easeOfUse: number;
  interfaceClarity: number;
  performance: number;
  featureUsefulness: number;
  recommend: boolean;
  feedback?: string;
  submittedAt: number;
}

export type TaskMeasurementType =
  | "IMPORT_STARTED"
  | "IMPORT_COMPLETED"
  | "SEARCH_STARTED"
  | "SEARCH_COMPLETED"
  | "EMAIL_OPENED"
  | "HEADERS_OPENED"
  | "ANALYSIS_OPENED"
  | "IOC_OPENED"
  | "AUTHENTICATION_OPENED"
  | "WORKFLOW_COMPLETED";

export interface TaskMeasurement {
  id: string;
  runId: string;
  taskType: TaskMeasurementType;
  timestamp: number;
  durationMs?: number;
  success?: boolean;
}

export interface BenchmarkValidation {
  id: string;
  benchmarkRunId: string;
  metric: "metadata" | "attachments" | "authentication" | "ioc" | "threads" | "correlation";
  sampleSize: number;
  correct?: number;
  truePositive?: number;
  falsePositive?: number;
  falseNegative?: number;
  verifiedAt: Date;
  notes?: string;
}

export type DatasetClass = "Tiny" | "Small" | "Medium" | "Large" | "Very Large";

export interface DatasetSpecification {
  id: string;
  name: string;
  sizeClass: DatasetClass;
  sizeRangeMb: string;
  plannedMessages: number;
  plannedAttachments: number;
  description: string;
}

export interface MethodologySection {
  id: string;
  title: string;
  description: string;
  metrics: {
    name: string;
    description: string;
    formula?: string;
    isGroundTruth: boolean;
  }[];
}
