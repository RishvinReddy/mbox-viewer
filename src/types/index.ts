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
  subject: string;
  emailIds: string[];
  lastMessageDate: Date;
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
  emailId: string;
  title: string;
  severity: 'Informational' | 'Low' | 'Medium' | 'High' | 'Critical';
  indicators: string[];
  notes: string;
  createdAt: Date;
}

export interface SearchIndex {
  id: string; // emailId
  text: string; // Tokenized searchable text
}
