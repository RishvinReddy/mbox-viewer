import Dexie, { type Table } from 'dexie';
import type { 
  Email, 
  Attachment, 
  Thread, 
  DomainStats, 
  MailboxMetadata, 
  SearchIndex,
  Contact,
  Finding
} from '@/types';

export class MailVaultDatabase extends Dexie {
  emails!: Table<Email, string>;
  attachments!: Table<Attachment, string>;
  contacts!: Table<Contact & { id: string }, string>;
  threads!: Table<Thread, string>;
  domains!: Table<DomainStats, string>;
  metadata!: Table<MailboxMetadata, string>;
  searchIndex!: Table<SearchIndex, string>;
  findings!: Table<Finding, string>;

  constructor() {
    super('MailVaultDB');
    this.version(6).stores({
      emails: 'id, date, subject, isRead, isStarred, hasAttachments, threadId, hash',
      attachments: 'id, emailId, filename, mimeType',
      contacts: 'id, address, name',
      threads: 'id, lastMessageDate',
      domains: 'domain, count',
      metadata: 'id, status',
      searchIndex: 'id, text',
      findings: 'id, emailId, severity'
    }).upgrade(async (tx) => {
      // Clear derived records due to V6 parser rewrite (V5 had broken leading newlines causing plain-text dumps)
      await tx.table('emails').clear();
      await tx.table('attachments').clear();
      await tx.table('contacts').clear();
      await tx.table('threads').clear();
      await tx.table('domains').clear();
      await tx.table('metadata').clear();
      await tx.table('searchIndex').clear();
      await tx.table('findings').clear();
    });
  }
}

export const db = new MailVaultDatabase();
