import { db } from '@/lib/db';
import type { Email, Attachment, Detection } from '@/types';
import { RuleRegistry } from './ruleRegistry';

export class AnomalyEngine {
  static async runBaseline(caseId: string): Promise<void> {
    const emails = await db.emails.toArray();
    const attachments = await db.attachments.toArray();
    
    // Map attachments by emailId for quick lookup
    const attachmentsByEmail = new Map<string, Attachment[]>();
    for (const att of attachments) {
      if (!attachmentsByEmail.has(att.emailId)) {
        attachmentsByEmail.set(att.emailId, []);
      }
      attachmentsByEmail.get(att.emailId)!.push(att);
    }

    const detections: Detection[] = [];

    for (const email of emails) {
      // 1. Authentication Failures (AUTH-001, AUTH-002, AUTH-003)
      if (email.authentication) {
        if (email.authentication.spf === 'fail' || email.authentication.spf === 'softfail') {
          detections.push(this.createDetection(caseId, 'AUTH-001', email.id, [
            { source: email.authentication.source, raw: email.authentication.raw }
          ]));
        }
        if (email.authentication.dkim === 'fail') {
          detections.push(this.createDetection(caseId, 'AUTH-002', email.id, [
            { raw: email.authentication.raw }
          ]));
        }
        if (email.authentication.dmarc === 'fail') {
          detections.push(this.createDetection(caseId, 'AUTH-003', email.id, [
            { raw: email.authentication.raw }
          ]));
        }
      }

      // 2. Identity Mismatches (IDENT-001, IDENT-002, IDENT-003)
      const fromHeader = email.from?.address?.toLowerCase();
      const replyToHeader = email.headers.find(h => h.key.toLowerCase() === 'reply-to')?.value;
      
      if (replyToHeader && fromHeader) {
        const replyToMatch = replyToHeader.match(/<([^>]+)>/) || [null, replyToHeader];
        const replyToAddress = replyToMatch[1]?.trim().toLowerCase();
        
        if (replyToAddress && replyToAddress !== fromHeader && !replyToAddress.includes('noreply')) {
          detections.push(this.createDetection(caseId, 'IDENT-001', email.id, [
            { from: fromHeader, replyTo: replyToAddress }
          ]));
        }
      }

      // 3. Attachments (FILE-001, FILE-002)
      const emailAttachments = attachmentsByEmail.get(email.id) || [];
      for (const att of emailAttachments) {
        const filename = att.filename.toLowerCase();
        const parts = filename.split('.');
        const ext = parts.pop();
        
        if (parts.length > 1) {
          // Check for double extension e.g. document.pdf.exe
          const prevExt = parts.pop();
          if (prevExt && ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'txt'].includes(prevExt)) {
            detections.push(this.createDetection(caseId, 'FILE-002', email.id, [
              { filename: att.filename }
            ]));
          }
        }

        const suspiciousExts = ['exe', 'bat', 'sh', 'js', 'vbs', 'scr', 'dll'];
        if (ext && suspiciousExts.includes(ext)) {
          detections.push(this.createDetection(caseId, 'FILE-001', email.id, [
            { filename: att.filename, extension: ext }
          ]));
        }
      }

      // 4. Structure (STRUCT-001)
      const messageIdHeader = email.headers.find(h => h.key.toLowerCase() === 'message-id')?.value;
      if (!messageIdHeader) {
        detections.push(this.createDetection(caseId, 'STRUCT-001', email.id, []));
      }
    }

    // Save detections to DB
    if (detections.length > 0) {
      await db.detections.bulkPut(detections);
    }
  }

  private static createDetection(caseId: string, ruleId: string, emailId: string | null, evidence: any[]): Detection {
    const rule = RuleRegistry[ruleId];
    if (!rule) {
      throw new Error(`Rule ${ruleId} not found in registry`);
    }

    return {
      id: crypto.randomUUID(),
      caseId,
      ruleId: rule.id,
      ruleVersion: rule.version,
      emailId,
      category: rule.category,
      severity: rule.severity,
      title: rule.name,
      description: rule.description,
      evidence,
      status: 'new',
      createdAt: new Date()
    };
  }
}
