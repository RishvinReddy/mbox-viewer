import { BenchmarkResult } from "../types";

export const ENGINEERING_TARGETS: BenchmarkResult[] = [
  {
    id: "target-parsing-success",
    name: "Parsing Success",
    category: "parsing",
    unit: "percent",
    target: 99,
    targetOperator: ">=",
    measuredValue: null,
    status: "planned",
    isGroundTruth: false,
    description: "Percentage of total detected MBOX records parsed without critical failure."
  },
  {
    id: "target-metadata-accuracy",
    name: "Metadata Accuracy",
    category: "metadata",
    unit: "percent",
    target: 98,
    targetOperator: ">=",
    measuredValue: null,
    status: "planned",
    isGroundTruth: true,
    description: "Accuracy of extracted sender, recipient, subject, and timestamp headers against ground-truth validation samples."
  },
  {
    id: "target-attachment-accuracy",
    name: "Attachment Accuracy",
    category: "attachments",
    unit: "percent",
    target: 98,
    targetOperator: ">=",
    measuredValue: null,
    status: "planned",
    isGroundTruth: true,
    description: "Accuracy of attachment boundary detection, MIME extraction, and SHA-256 generation."
  },
  {
    id: "target-search-median",
    name: "Median Search Latency",
    category: "search",
    unit: "ms",
    target: 500,
    targetOperator: "<",
    measuredValue: null,
    status: "planned",
    isGroundTruth: false,
    description: "Median query execution latency across filtering and keyword search benchmarks."
  },
  {
    id: "target-search-p95",
    name: "P95 Search Latency",
    category: "search",
    unit: "ms",
    target: 1000,
    targetOperator: "<",
    measuredValue: null,
    status: "planned",
    isGroundTruth: false,
    description: "95th percentile query execution latency across filtering and keyword search benchmarks."
  },
  {
    id: "target-dataset-completion",
    name: "Dataset Completion",
    category: "reliability",
    unit: "percent",
    target: 100,
    targetOperator: "==",
    measuredValue: null,
    status: "planned",
    isGroundTruth: false,
    description: "Rate of complete archive ingestion without browser crash, memory exhaustion, or worker deadlock."
  },
  {
    id: "target-task-success",
    name: "User Task Success",
    category: "usability",
    unit: "percent",
    target: 90,
    targetOperator: ">=",
    measuredValue: null,
    status: "planned",
    isGroundTruth: false,
    description: "Percentage of standard forensic investigation tasks completed successfully by study participants."
  },
  {
    id: "target-usability-rating",
    name: "Usability Rating",
    category: "usability",
    unit: "rating",
    target: 4.0,
    targetOperator: ">=",
    measuredValue: null,
    status: "planned",
    isGroundTruth: false,
    description: "Average Likert rating (1-5) across interface clarity, ease of use, performance satisfaction, and feature usefulness."
  }
];
