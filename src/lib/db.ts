import Dexie, { type Table } from 'dexie';
import type { 
  Email, 
  Attachment, 
  Thread, 
  DomainStats, 
  MailboxMetadata, 
  SearchIndex,
  Contact,
  Finding,
  InvestigationCase,
  CaseMailbox,
  Indicator,
  IndicatorObservation,
  Evidence,
  Note,
  Detection,
  AnalysisJob,
  ThreadMessage,
  ReportSnapshot
} from '@/types';
import type {
  ImportBenchmark,
  SearchBenchmarkSample,
  UsabilityEvaluation,
  TaskMeasurement,
  BenchmarkValidation
} from '@/lib/benchmarks/types';

export class MailVaultDatabase extends Dexie {
  emails!: Table<Email, string>;
  attachments!: Table<Attachment, string>;
  contacts!: Table<Contact & { id: string }, string>;
  threads!: Table<Thread, string>;
  domains!: Table<DomainStats, string>;
  mailboxes!: Table<MailboxMetadata, string>; // Previously metadata
  searchIndex!: Table<SearchIndex, string>;
  findings!: Table<Finding, string>;
  
  // V2.1 Investigation Tables
  cases!: Table<InvestigationCase, string>;
  caseMailboxes!: Table<CaseMailbox, string>;
  iocs!: Table<Indicator, string>;
  iocObservations!: Table<IndicatorObservation, string>;
  evidence!: Table<Evidence, string>;
  notes!: Table<Note, string>;

  // V2.1 Phase 2 Tables
  detections!: Table<Detection, string>;
  analysisJobs!: Table<AnalysisJob, string>;
  threadMessages!: Table<ThreadMessage, string>;
  reportSnapshots!: Table<ReportSnapshot, string>;

  // V2.1 Benchmark & Evaluation Tables
  benchmarkRuns!: Table<ImportBenchmark, string>;
  benchmarkSearchSamples!: Table<SearchBenchmarkSample, string>;
  benchmarkUsability!: Table<UsabilityEvaluation, string>;
  benchmarkTasks!: Table<TaskMeasurement, string>;
  benchmarkValidations!: Table<BenchmarkValidation, string>;

  // Schema metadata
  readonly schemaVersion = 10;
  readonly parserVersion = 3;
  readonly analysisVersion = 2;

  constructor() {
    super('MailVaultDB');
    
    // V7: V2.1 Investigation Engine Upgrade
    this.version(7).stores({
      emails: 'id, date, subject, isRead, isStarred, hasAttachments, threadId, hash',
      attachments: 'id, emailId, filename, mimeType',
      contacts: 'id, address, name',
      threads: 'id, lastMessageDate',
      domains: 'domain, count',
      mailboxes: 'id, status',
      searchIndex: 'id, text',
      cases: 'id, caseNumber, status, priority, createdAt',
      caseMailboxes: 'id, caseId, mailboxId',
      iocs: 'id, type, normalizedValue, observationCount',
      iocObservations: 'id, indicatorId, emailId, source, observedAt',
      evidence: 'id, caseId, type, itemId',
      findings: 'id, caseId, severity, createdAt',
      notes: 'id, caseId, createdAt'
    }).upgrade(async (tx) => {
      if (tx.table('metadata')) {
        await tx.table('metadata').clear();
      }
      await tx.table('emails').clear();
      await tx.table('attachments').clear();
      await tx.table('contacts').clear();
      await tx.table('threads').clear();
      await tx.table('domains').clear();
      await tx.table('searchIndex').clear();
      console.warn('Local database upgraded to V7. Previously imported mailbox data must be re-imported.');
    });

    // V8: V2.1 Phase 2 (Detection Model, Thread Reconstruction, Reporting)
    this.version(8).stores({
      detections: 'id, caseId, ruleId, category, severity, status, createdAt',
      analysisJobs: 'id, caseId, type, status, startedAt',
      threadMessages: 'id, threadId, emailId, parentEmailId, depth, sequence',
      reportSnapshots: 'id, caseId, generatedAt, reportType'
    });

    // V9: Index mailboxId on threads
    this.version(9).stores({
      threads: 'id, mailboxId, lastMessageDate'
    });

    // V10: V2.1 Statistical Testing & Evaluation (Isolated Benchmark Subsystem)
    // Additive migration: existing tables and data are NOT cleared or modified.
    this.version(10).stores({
      benchmarkRuns: 'id, datasetName, startedAt',
      benchmarkSearchSamples: 'id, runId, timestamp',
      benchmarkUsability: 'id, participantId, submittedAt',
      benchmarkTasks: 'id, runId, taskType, timestamp',
      benchmarkValidations: 'id, benchmarkRunId, metric, verifiedAt'
    });
  }
}

export const db = new MailVaultDatabase();
