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
  Note
} from '@/types';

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

  // Schema metadata
  readonly schemaVersion = 7;
  readonly parserVersion = 3;
  readonly analysisVersion = 1;

  constructor() {
    super('MailVaultDB');
    
    // V7: V2.1 Investigation Engine Upgrade
    this.version(7).stores({
      emails: 'id, date, subject, isRead, isStarred, hasAttachments, threadId, hash',
      attachments: 'id, emailId, filename, mimeType',
      contacts: 'id, address, name',
      threads: 'id, lastMessageDate',
      domains: 'domain, count',
      mailboxes: 'id, status', // Changed from metadata to mailboxes
      searchIndex: 'id, text',
      
      // New V2.1 Tables
      cases: 'id, caseNumber, status, priority, createdAt',
      caseMailboxes: 'id, caseId, mailboxId',
      iocs: 'id, type, normalizedValue, observationCount',
      iocObservations: 'id, indicatorId, emailId, source, observedAt',
      evidence: 'id, caseId, type, itemId',
      findings: 'id, caseId, severity, createdAt',
      notes: 'id, caseId, createdAt'
    }).upgrade(async (tx) => {
      // Complete database wipe for V7 due to major architectural shift.
      // We safely clear everything.
      if (tx.table('metadata')) {
        await tx.table('metadata').clear(); // Clear the old table if it exists
      }
      await tx.table('emails').clear();
      await tx.table('attachments').clear();
      await tx.table('contacts').clear();
      await tx.table('threads').clear();
      await tx.table('domains').clear();
      await tx.table('searchIndex').clear();
      
      // Send a console warning (in production this would be handled by the UI)
      console.warn('Local database upgraded to V7. Previously imported mailbox data must be re-imported.');
    });
  }
}

export const db = new MailVaultDatabase();
