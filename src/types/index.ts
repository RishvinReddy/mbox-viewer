export interface Email {
  id: string; // Message-ID or generated UUID
  subject: string | null;
  from: Contact | null;
  to: Contact[];
  cc?: Contact[];
  bcc?: Contact[];
  
  // Advanced destination provenance
  deliveredTo: string[];
  xOriginalTo: string[];
  envelopeTo: string[];

  date: string | null;
  dateSource: "date-header" | "received-header" | "mbox-envelope" | null;
  
  html?: string;
  text?: string;
  headers: { key: string; value: string }[];
  isRead: boolean;
  isStarred: boolean;
  hasAttachments: boolean;
  attachmentIds: string[];
  threadId?: string;

  // Forensic/Security specific
  mboxEnvelope?: {
    sender: string | null;
    timestamp: string | null;
    raw: string;
  };
  
  authentication: {
    spf: string | null;
    dkim: string | null;
    dmarc: string | null;
    source: string | null;
    raw: string | null;
  };
  
  originatingIp?: string;
  hash: string; // SHA-256 of the raw email

  // Diagnostics
  parserStatus: 'success' | 'partial' | 'failed';
  parserWarnings: string[];
  fallbackUsed: boolean;
}

export interface Contact {
  name: string | null;
  address: string;
}

export interface Attachment {
  id: string;
  emailId: string;
  filename: string;
  mimeType: string;
  size: number;
  content: Blob; // The actual file data stored in Dexie
  sha256?: string;
}

export interface Thread {
  id: string;
  mailboxId: string;
  rootMessageId: string | null;
  subject: string | null;
  firstMessageAt: Date | null;
  lastMessageAt: Date | null;
  messageCount: number;
}

export interface ThreadMessage {
  id: string; // Add id for Dexie
  threadId: string;
  emailId: string;
  parentEmailId: string | null;
  depth: number;
  sequence: number;
}

export interface DomainStats {
  domain: string;
  count: number;
}

export interface MailboxMetadata {
  id: string;
  filename: string;
  size: number;
  hash: string; // SHA-256 of the entire MBOX file
  totalEmails: number;
  processedEmails: number;
  status: 'parsing' | 'completed' | 'error';
  lastUpdated: Date;
  parserVersion: number;
}

export interface Finding {
  id: string;
  caseId: string;
  title: string;
  description: string;
  severity: 'Informational' | 'Low' | 'Medium' | 'High' | 'Critical';
  indicators: string[]; // references to Indicator IDs
  createdAt: Date;
  updatedAt: Date;
}

export interface SearchIndex {
  id: string; // emailId
  text: string; // Tokenized searchable text
}

export interface InvestigationCase {
  id: string; // UUID
  caseNumber: string; // e.g., MBOX-2026-001
  title: string;
  description: string | null;
  investigator: string;
  status: 'open' | 'in-review' | 'closed' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'critical';
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
}

export interface CaseMailbox {
  id: string; // UUID
  caseId: string; // UUID of the InvestigationCase
  mailboxId: string; // SHA-256 hash or ID of the MailboxMetadata
  addedAt: Date;
}

export type IndicatorType =
  | 'email'
  | 'domain'
  | 'hostname'
  | 'ipv4'
  | 'ipv6'
  | 'url'
  | 'sha256'
  | 'sha1'
  | 'md5'
  | 'message-id';

export interface Indicator {
  id: string; // UUID
  type: IndicatorType;
  normalizedValue: string;
  displayValue: string;
  firstSeen: Date | null;
  lastSeen: Date | null;
  observationCount: number;
}

export interface IndicatorObservation {
  id: string; // UUID
  indicatorId: string;
  emailId: string;
  source: 'header' | 'body' | 'html' | 'attachment' | 'authentication' | 'routing';
  field?: string;
  observedAt: Date | null;
}

export interface Evidence {
  id: string; // UUID
  caseId: string;
  type: 'email' | 'indicator' | 'attachment';
  itemId: string; // The ID of the email, indicator, or attachment
  taggedAt: Date;
  notes: string;
}

export interface Note {
  id: string; // UUID
  caseId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Detection {
  id: string;
  caseId: string;
  ruleId: string;
  ruleVersion: number;
  emailId: string | null;
  category: 'authentication' | 'identity' | 'attachment' | 'temporal' | 'structure' | 'content' | 'correlation';
  severity: 'info' | 'low' | 'medium' | 'high';
  title: string;
  description: string;
  evidence: any[]; // Specific evidence context
  status: 'new' | 'reviewed' | 'dismissed' | 'promoted';
  createdAt: Date;
}

export interface AnalysisJob {
  id: string;
  caseId: string;
  type: 'baseline' | 'full' | 'correlation' | 'threads';
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  startedAt: Date | null;
  completedAt: Date | null;
  processed: number;
  total: number;
  analysisVersion: number;
  error: string | null;
}

export interface ReportSnapshot {
  id: string;
  caseId: string;
  generatedAt: Date;
  reportType: 'manifest' | 'investigation';
  applicationVersion: string;
  parserVersion: number;
  analysisVersion: number;
  ruleVersions: Record<string, number>;
  sourceMboxHash: string;
  investigator: string;
}

