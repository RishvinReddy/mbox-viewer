import { db } from '@/lib/db';
import type { Email, Attachment } from '@/types';

export interface Anomaly {
  id: string;
  emailId: string;
  type: 'auth_failure' | 'identity_mismatch' | 'suspicious_attachment' | 'timestamp_anomaly' | 'malformed_header';
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
}

export class AnomalyEngine {
  static async analyzeDataset(): Promise<Anomaly[]> {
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

    const anomalies: Anomaly[] = [];

    for (const email of emails) {
      // 1. Authentication Failures
      if (email.authentication) {
        if (email.authentication.spf === 'fail' || email.authentication.spf === 'softfail') {
          anomalies.push({
            id: crypto.randomUUID(),
            emailId: email.id,
            type: 'auth_failure',
            severity: 'high',
            title: 'SPF Failure',
            description: `SPF check failed for domain: ${email.authentication.source || 'unknown'}`
          });
        }
        if (email.authentication.dkim === 'fail') {
          anomalies.push({
            id: crypto.randomUUID(),
            emailId: email.id,
            type: 'auth_failure',
            severity: 'high',
            title: 'DKIM Failure',
            description: 'DKIM signature validation failed.'
          });
        }
        if (email.authentication.dmarc === 'fail') {
          anomalies.push({
            id: crypto.randomUUID(),
            emailId: email.id,
            type: 'auth_failure',
            severity: 'high',
            title: 'DMARC Failure',
            description: 'DMARC policy validation failed.'
          });
        }
      }

      // 2. Identity Mismatches
      const fromHeader = email.from?.address?.toLowerCase();
      
      // Extract Reply-To from headers
      const replyToHeader = email.headers.find(h => h.key.toLowerCase() === 'reply-to')?.value;
      if (replyToHeader && fromHeader) {
        // Simple extraction of email from Reply-To if it's in format Name <email@domain.com>
        const replyToMatch = replyToHeader.match(/<([^>]+)>/) || [null, replyToHeader];
        const replyToAddress = replyToMatch[1]?.trim().toLowerCase();
        
        if (replyToAddress && replyToAddress !== fromHeader && !replyToAddress.includes('noreply')) {
          anomalies.push({
            id: crypto.randomUUID(),
            emailId: email.id,
            type: 'identity_mismatch',
            severity: 'medium',
            title: 'From / Reply-To Mismatch',
            description: `Visible From is ${fromHeader} but replies are directed to ${replyToAddress}.`
          });
        }
      }

      // 3. Suspicious Attachments
      const emailAttachments = attachmentsByEmail.get(email.id) || [];
      for (const att of emailAttachments) {
        const ext = att.filename.split('.').pop()?.toLowerCase();
        const suspiciousExts = ['exe', 'bat', 'sh', 'js', 'vbs', 'scr', 'dll'];
        
        if (ext && suspiciousExts.includes(ext)) {
          anomalies.push({
            id: crypto.randomUUID(),
            emailId: email.id,
            type: 'suspicious_attachment',
            severity: 'high',
            title: 'Executable Attachment',
            description: `Attachment ${att.filename} has a potentially dangerous extension.`
          });
        }
      }
    }

    return anomalies;
  }
}
