import { db } from '@/lib/db';
import type { Thread, ThreadMessage, Email } from '@/types';

export class ThreadEngine {
  static async reconstructThreads(mailboxId: string): Promise<void> {
    const emails = await db.emails.toArray();
    
    const messageIdMap = new Map<string, Email>();
    for (const email of emails) {
      const msgIdHeader = email.headers.find(h => h.key.toLowerCase() === 'message-id')?.value;
      if (msgIdHeader) {
        // Strip angle brackets for cleaner matching
        const cleanMsgId = msgIdHeader.replace(/[<>]/g, '').trim();
        messageIdMap.set(cleanMsgId, email);
      }
    }

    const threads = new Map<string, Thread>();
    const threadMessages: ThreadMessage[] = [];

    // Helper to find or create a thread
    const getOrCreateThread = (rootEmail: Email): Thread => {
      if (!threads.has(rootEmail.id)) {
        threads.set(rootEmail.id, {
          id: crypto.randomUUID(),
          mailboxId,
          rootMessageId: rootEmail.id,
          subject: rootEmail.subject,
          firstMessageAt: rootEmail.date ? new Date(rootEmail.date) : null,
          lastMessageAt: rootEmail.date ? new Date(rootEmail.date) : null,
          messageCount: 0
        });
      }
      return threads.get(rootEmail.id)!;
    };

    // Helper to parse references
    const parseReferences = (headerValue: string): string[] => {
      if (!headerValue) return [];
      const refs = headerValue.match(/<([^>]+)>/g);
      return refs ? refs.map(r => r.replace(/[<>]/g, '').trim()) : [];
    };

    const processedEmails = new Set<string>();

    for (const email of emails) {
      if (processedEmails.has(email.id)) continue;

      let parentId: string | null = null;
      let rootId: string = email.id;
      let depth = 0;

      // 1. Try In-Reply-To
      const inReplyToHeader = email.headers.find(h => h.key.toLowerCase() === 'in-reply-to')?.value;
      if (inReplyToHeader) {
        const cleanInReplyTo = inReplyToHeader.replace(/[<>]/g, '').trim();
        const parentEmail = messageIdMap.get(cleanInReplyTo);
        if (parentEmail) {
          parentId = parentEmail.id;
          rootId = parentEmail.id;
        }
      }

      // 2. Try References (if In-Reply-To didn't yield a direct parent, use the last Reference as parent)
      const referencesHeader = email.headers.find(h => h.key.toLowerCase() === 'references')?.value;
      if (referencesHeader) {
        const refs = parseReferences(referencesHeader);
        if (refs.length > 0) {
          // The first reference is usually the root
          const rootEmail = messageIdMap.get(refs[0]);
          if (rootEmail) {
            rootId = rootEmail.id;
          }

          if (!parentId) {
            // The last reference is usually the immediate parent
            const lastRefEmail = messageIdMap.get(refs[refs.length - 1]);
            if (lastRefEmail) {
              parentId = lastRefEmail.id;
            }
          }
          
          depth = refs.length;
        }
      }

      // 3. Fallback to Subject grouping (conservative)
      if (!parentId && rootId === email.id && email.subject) {
        // Strip Re:, Fwd: etc
        const cleanSubject = email.subject.replace(/^(Re|Fwd|Fw|Aw|Rép|Antwort):\s*/i, '').trim();
        if (cleanSubject !== email.subject) {
          // This is a reply, try to find an earlier message with the same clean subject
          // This is O(N) but bounded if we do a quick pass
          const earlierSameSubject = emails.find(e => {
             if (e.id === email.id) return false;
             if (!e.subject) return false;
             const eCleanSubj = e.subject.replace(/^(Re|Fwd|Fw|Aw|Rép|Antwort):\s*/i, '').trim();
             return eCleanSubj === cleanSubject && 
                    e.date && email.date && 
                    new Date(e.date) < new Date(email.date);
          });
          
          if (earlierSameSubject) {
            parentId = earlierSameSubject.id;
            rootId = earlierSameSubject.id; // Approximate
            depth = 1;
          }
        }
      }

      const rootEmailObj = emails.find(e => e.id === rootId) || email;
      const thread = getOrCreateThread(rootEmailObj);
      
      thread.messageCount += 1;
      const emailDate = email.date ? new Date(email.date) : null;
      if (emailDate) {
        if (!thread.firstMessageAt || emailDate < thread.firstMessageAt) thread.firstMessageAt = emailDate;
        if (!thread.lastMessageAt || emailDate > thread.lastMessageAt) thread.lastMessageAt = emailDate;
      }

      threadMessages.push({
        id: crypto.randomUUID(),
        threadId: thread.id,
        emailId: email.id,
        parentEmailId: parentId,
        depth: depth,
        sequence: thread.messageCount
      });

      // Update email with threadId for reverse lookup
      await db.emails.update(email.id, { threadId: thread.id });

      processedEmails.add(email.id);
    }

    // Persist to DB
    if (threads.size > 0) {
      await db.threads.bulkPut(Array.from(threads.values()));
    }
    if (threadMessages.length > 0) {
      await db.threadMessages.bulkPut(threadMessages);
    }
  }
}
