import { MboxCoordinator } from './coordinator';
import { db } from '../db';
import { useMailVaultStore } from '@/store';

class ParserManager {
  private coordinator: MboxCoordinator | null = null;
  private currentMailboxId: string | null = null;

  async startParsing(file: File) {
    if (this.coordinator) {
      this.coordinator.terminate();
    }
    
    // Clear the database for the new mailbox
    await this.clearDatabase();

    this.coordinator = new MboxCoordinator(file);
    this.currentMailboxId = this.coordinator.getMailboxId();
    await this.coordinator.start();
  }

  async clearDatabase() {
    await db.emails.clear();
    await db.attachments.clear();
    await db.contacts.clear();
    await db.threads.clear();
    await db.domains.clear();
    await db.mailboxes.clear();
    await db.searchIndex.clear();
    await db.findings.clear();
    
    // Reset global state
    useMailVaultStore.getState().setViewMode('inbox');
    useMailVaultStore.getState().setSearchQuery('');
    useMailVaultStore.getState().setSelectedEmailId(null);
  }

  stopParsing() {
    if (this.coordinator) {
      this.coordinator.terminate();
      this.coordinator = null;
      useMailVaultStore.getState().setParsing(false);
    }
  }

  isParsing(): boolean {
    return useMailVaultStore.getState().isParsing;
  }
}

export const parserManager = new ParserManager();
