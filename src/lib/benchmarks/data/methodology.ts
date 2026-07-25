import { DatasetSpecification, MethodologySection } from "../types";

export const PLANNED_DATASETS: DatasetSpecification[] = [
  { id: "ds-01", name: "Dataset-01 (Tiny)", sizeClass: "Tiny", sizeRangeMb: "18 MB", plannedMessages: 384, plannedAttachments: 61, description: "Small individual mailbox for quick unit and smoke verification." },
  { id: "ds-02", name: "Dataset-02 (Tiny)", sizeClass: "Tiny", sizeRangeMb: "24 MB", plannedMessages: 512, plannedAttachments: 83, description: "Personal archive sample with standard MIME headers." },
  { id: "ds-03", name: "Dataset-03 (Small)", sizeClass: "Small", sizeRangeMb: "48 MB", plannedMessages: 1042, plannedAttachments: 145, description: "Corporate team correspondence with mixed HTML/plain body structures." },
  { id: "ds-04", name: "Dataset-04 (Small)", sizeClass: "Small", sizeRangeMb: "85 MB", plannedMessages: 1890, plannedAttachments: 310, description: "Multi-language character sets and RFC2047 encoded headers." },
  { id: "ds-05", name: "Dataset-05 (Medium)", sizeClass: "Medium", sizeRangeMb: "142 MB", plannedMessages: 3150, plannedAttachments: 520, description: "Heavy attachment corpus with embedded images and PDFs." },
  { id: "ds-06", name: "Dataset-06 (Medium)", sizeClass: "Medium", sizeRangeMb: "215 MB", plannedMessages: 4820, plannedAttachments: 780, description: "Mailing list archive with complex thread hierarchies." },
  { id: "ds-07", name: "Dataset-07 (Medium)", sizeClass: "Medium", sizeRangeMb: "284 MB", plannedMessages: 6100, plannedAttachments: 940, description: "Forensic incident investigation sample containing simulated IOCs." },
  { id: "ds-08", name: "Dataset-08 (Large)", sizeClass: "Large", sizeRangeMb: "412 MB", plannedMessages: 6241, plannedAttachments: 1105, description: "Enterprise mailbox export with deep forwarding chains and DKIM/SPF headers." },
  { id: "ds-09", name: "Dataset-09 (Large)", sizeClass: "Large", sizeRangeMb: "540 MB", plannedMessages: 8120, plannedAttachments: 1420, description: "High-volume transactional system notification logs." },
  { id: "ds-10", name: "Dataset-10 (Very Large)", sizeClass: "Very Large", sizeRangeMb: "810 MB", plannedMessages: 11425, plannedAttachments: 1890, description: "Multi-year executive correspondence archive." },
  { id: "ds-11", name: "Dataset-11 (Very Large)", sizeClass: "Very Large", sizeRangeMb: "986 MB", plannedMessages: 4820, plannedAttachments: 2450, description: "Maximum benchmark boundary sample (< 1 GB strict limit) for memory stability evaluation." }
];

export const GROUND_TRUTH_SAMPLES = {
  emails: 1000,
  metadataFields: 4000,
  attachments: 500,
  authenticationRecords: 250,
  iocLabelledMessages: 300,
  conversationThreads: 57,
  correlationCases: 250,
  note: "Planned validation samples until manually verified against ground truth."
};

export const METHODOLOGY_SECTIONS: MethodologySection[] = [
  {
    id: "overview",
    title: "Overview",
    description: "Engineering evaluation of parsing accuracy, performance, forensic correctness, reliability, and usability across 11 standardized MBOX datasets totaling ~3.56 GB and 48,504 planned email records.",
    metrics: [
      { name: "Evaluation Protocol", description: "Structured testing methodology observing real browser runtime performance without modifying core application behavior.", isGroundTruth: false },
      { name: "Validation Status", description: "Strict separation between automatically measured runtime metrics and ground-truth validated forensic accuracy.", isGroundTruth: false }
    ]
  },
  {
    id: "accuracy",
    title: "Accuracy",
    description: "Evaluation of MBOX envelope separation, RFC822 header parsing, MIME payload decoding, and metadata extraction accuracy.",
    metrics: [
      { name: "Parsing success", description: "Percentage of detected messages parsed without critical error.", formula: "(Successful / Total) * 100", isGroundTruth: false },
      { name: "Partial parse rate", description: "Percentage of messages with missing non-fatal headers (e.g., missing Date or Subject).", formula: "(Partial / Total) * 100", isGroundTruth: false },
      { name: "Failure rate", description: "Percentage of messages failing parser envelope or MIME structure decoding.", formula: "(Failed / Total) * 100", isGroundTruth: false },
      { name: "Sender accuracy", description: "Correct extraction of From email address and display name against validation sample.", isGroundTruth: true },
      { name: "Recipient accuracy", description: "Correct extraction of To, CC, BCC, and Delivered-To headers against validation sample.", isGroundTruth: true },
      { name: "Subject accuracy", description: "Correct RFC2047 decoding of multilingual and special character subjects.", isGroundTruth: true },
      { name: "Date accuracy", description: "Precision of Date header parsing and UTC normalization.", isGroundTruth: true },
      { name: "Overall metadata accuracy", description: "Composite accuracy score across all 4,000 verified metadata fields.", isGroundTruth: true },
      { name: "Detection accuracy", description: "Accuracy of identifying MIME multipart boundary attachment definitions.", isGroundTruth: true },
      { name: "Extraction accuracy", description: "Binary fidelity of extracted attachment Blob payloads against original file streams.", isGroundTruth: true },
      { name: "SHA-256 generation", description: "Cryptographic hash match rate of extracted attachment blobs against ground-truth hashes.", isGroundTruth: true }
    ]
  },
  {
    id: "performance",
    title: "Performance",
    description: "Measurement of browser Web Worker streaming throughput, memory consumption, and search query execution latency.",
    metrics: [
      { name: "Processing throughput", description: "Average rate of messages processed per second across active workers.", formula: "Total Messages / Total Processing Time (sec)", isGroundTruth: false },
      { name: "Data throughput", description: "Average megabytes of raw MBOX data ingested and parsed per second.", formula: "Total MB / Total Processing Time (sec)", isGroundTruth: false },
      { name: "Total import time", description: "Wall-clock time elapsed from file drop to completion of parser worker pool.", isGroundTruth: false },
      { name: "Time to first message", description: "Latency from import start until the first parsed email record is available in the UI.", isGroundTruth: false },
      { name: "Median search latency", description: "50th percentile query latency across keyword and operator filtering.", isGroundTruth: false },
      { name: "P95 search latency", description: "95th percentile query latency across complex multi-operator forensic searches.", isGroundTruth: false }
    ]
  },
  {
    id: "forensics",
    title: "Forensics",
    description: "Verification of automated digital forensic analysis, email authentication verification, indicator of compromise (IOC) extraction, and thread reconstruction.",
    metrics: [
      { name: "Header extraction accuracy", description: "Fidelity of extracting Received chain and non-standard X-headers.", isGroundTruth: true },
      { name: "Authentication extraction accuracy", description: "Correct parsing of SPF, DKIM, and DMARC verification results from Authentication-Results headers.", isGroundTruth: true },
      { name: "IOC Precision", description: "Proportion of extracted IPs, domains, URLs, and hashes that are genuine indicators (True Positives / (True Positives + False Positives)).", formula: "TP / (TP + FP)", isGroundTruth: true },
      { name: "IOC Recall", description: "Proportion of ground-truth IOCs successfully extracted from email headers and bodies (True Positives / (True Positives + False Negatives)).", formula: "TP / (TP + FN)", isGroundTruth: true },
      { name: "Thread reconstruction accuracy", description: "Correct parent-child grouping of conversation hierarchies via In-Reply-To and References headers.", isGroundTruth: true },
      { name: "Correlation accuracy", description: "Accuracy of automated multi-mailbox entity correlation across common actors and domains.", isGroundTruth: true }
    ]
  },
  {
    id: "reliability",
    title: "Reliability",
    description: "Assessment of local-first storage stability, IndexedDB transaction integrity, and large-file memory handling.",
    metrics: [
      { name: "Dataset completion rate", description: "Percentage of benchmark runs completing 100% of records without browser crash or OOM exception.", isGroundTruth: false },
      { name: "Large-file stability", description: "Stable ingestion of archives approaching the strict 1 GB browser memory boundary.", isGroundTruth: false },
      { name: "IndexedDB persistence", description: "Data integrity verification after page reload and offline query execution.", isGroundTruth: false },
      { name: "Parser recovery", description: "Resilience against malformed message boundaries and corrupted MIME chunks.", isGroundTruth: false }
    ]
  },
  {
    id: "usability",
    title: "Usability",
    description: "Structured evaluation of user interface clarity, workflow ergonomics, and task completion efficiency across 15 study participants (P01–P15).",
    metrics: [
      { name: "Import success", description: "Rate of users successfully locating and loading an archive file without assistance.", isGroundTruth: false },
      { name: "Search success", description: "Rate of users successfully executing targeted keyword and filter queries.", isGroundTruth: false },
      { name: "Inspection success", description: "Rate of users successfully navigating to raw headers, MIME tree, and authentication analysis.", isGroundTruth: false },
      { name: "Investigation success", description: "Rate of users successfully creating a case, tagging evidence, and exporting an investigation report.", isGroundTruth: false },
      { name: "Average task completion time", description: "Mean time taken by participants to complete standardized forensic workflows.", isGroundTruth: false },
      { name: "Ease of use", description: "Likert scale (1-5) rating on general workflow ergonomics.", isGroundTruth: false },
      { name: "Interface clarity", description: "Likert scale (1-5) rating on visual hierarchy, typography, and data layout.", isGroundTruth: false },
      { name: "Performance satisfaction", description: "Likert scale (1-5) rating on perceived responsiveness during search and parsing.", isGroundTruth: false },
      { name: "Feature usefulness", description: "Likert scale (1-5) rating on the utility of forensic analysis and timeline tools.", isGroundTruth: false },
      { name: "Overall rating", description: "Composite Likert score across all subjective usability evaluation dimensions.", isGroundTruth: false },
      { name: "Recommendation rate", description: "Percentage of participants responding YES to recommending MBOX Viewer for digital forensics.", isGroundTruth: false }
    ]
  },
  {
    id: "datasets",
    title: "Datasets",
    description: "Specification of the 11 standardized benchmark MBOX archives spanning 5 size classes from 18 MB to 986 MB.",
    metrics: [
      { name: "Tiny (< 25 MB)", description: "Dataset-01 (18 MB) and Dataset-02 (24 MB), used for smoke testing and quick validation.", isGroundTruth: false },
      { name: "Small (25–100 MB)", description: "Dataset-03 (48 MB) and Dataset-04 (85 MB), representing daily correspondence snippets.", isGroundTruth: false },
      { name: "Medium (100–300 MB)", description: "Dataset-05 (142 MB), Dataset-06 (215 MB), and Dataset-07 (284 MB), standard investigation samples.", isGroundTruth: false },
      { name: "Large (300–600 MB)", description: "Dataset-08 (412 MB) and Dataset-09 (540 MB), high-volume corporate archives.", isGroundTruth: false },
      { name: "Very Large (600 MB–1 GB)", description: "Dataset-10 (810 MB) and Dataset-11 (986 MB), stress-testing memory limits below 1 GB.", isGroundTruth: false }
    ]
  },
  {
    id: "methodology",
    title: "Methodology",
    description: "Mathematical formulas and academic definitions governing statistical aggregation and verification in MBOX Viewer.",
    metrics: [
      { name: "Parsing Success Rate", description: "Formula: (Successfully Parsed Messages / Total Detected Messages) × 100", formula: "(Successful / Total) * 100", isGroundTruth: false },
      { name: "Precision", description: "Proportion of positive identifications that were actually correct.", formula: "TP / (TP + FP)", isGroundTruth: true },
      { name: "Recall", description: "Proportion of actual positive conditions that were correctly identified.", formula: "TP / (TP + FN)", isGroundTruth: true },
      { name: "Median Latency", description: "50th percentile value of sorted duration sample measurements.", formula: "sorted[middle]", isGroundTruth: false },
      { name: "P95 Latency", description: "95th percentile value below which 95% of sample latencies fall.", formula: "sorted[ceil(0.95 * N) - 1]", isGroundTruth: false }
    ]
  }
];
