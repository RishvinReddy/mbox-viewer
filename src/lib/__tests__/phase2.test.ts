import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { db } from '../db';
import { AnomalyEngine } from '../analysis/anomalyEngine';
import { CorrelationEngine } from '../analysis/correlationEngine';
import { ThreadEngine } from '../analysis/threadEngine';
import type { Email } from '@/types';

describe('Phase 2 Engines', () => {
  beforeEach(async () => {
    // Reset DB between tests
    await db.delete();
    await db.open();
  });

  const mailboxId = 'mb-1';
  const caseId = 'case-1';

  it('ThreadEngine correctly reconstructs parent-child relationships', async () => {
    const rootId = 'msg-1';
    const childId = 'msg-2';
    const emails: Partial<Email>[] = [
      {
        id: rootId,
        subject: 'Investigation Update',
        date: new Date('2024-01-01T10:00:00Z').toISOString(),
        headers: [
          { key: 'Message-ID', value: '<root@example.com>' }
        ]
      },
      {
        id: childId,
        subject: 'Re: Investigation Update',
        date: new Date('2024-01-01T10:05:00Z').toISOString(),
        headers: [
          { key: 'Message-ID', value: '<child@example.com>' },
          { key: 'In-Reply-To', value: '<root@example.com>' }
        ]
      }
    ];

    await db.emails.bulkPut(emails as Email[]);
    await ThreadEngine.reconstructThreads(mailboxId);

    const threads = await db.threads.toArray();
    expect(threads.length).toBe(1);
    expect(threads[0].messageCount).toBe(2);
    expect(threads[0].subject).toBe('Investigation Update');

    const threadMessages = await db.threadMessages.toArray();
    expect(threadMessages.length).toBe(2);
    
    const rootThreadMsg = threadMessages.find(tm => tm.emailId === rootId);
    const childThreadMsg = threadMessages.find(tm => tm.emailId === childId);
    
    expect(rootThreadMsg?.parentEmailId).toBeNull();
    expect(childThreadMsg?.parentEmailId).toBe(rootId);
    expect(childThreadMsg?.depth).toBeGreaterThanOrEqual(0);
  });

  it('AnomalyEngine correctly detects SPF failure baseline rule', async () => {
    const emailId = 'msg-spf-fail';
    const emails: Partial<Email>[] = [
      {
        id: emailId,
        subject: 'Wire Transfer Request',
        from: { name: 'CEO', address: 'ceo@company.com' },
        authentication: {
          spf: 'fail',
          dkim: 'none',
          dmarc: 'none',
          raw: 'fail',
          source: '192.168.1.1'
        },
        headers: [
          { key: 'Received-SPF', value: 'fail (domain of attacker.com does not designate 192.168.1.1 as permitted sender)' }
        ]
      }
    ];

    await db.emails.bulkPut(emails as Email[]);
    
    await AnomalyEngine.runBaseline(caseId);
    
    const detections = await db.detections.where('caseId').equals(caseId).toArray();
    expect(detections.length).toBeGreaterThan(0);
    
    const spfDetection = detections.find(d => d.ruleId === 'AUTH-001');
    expect(spfDetection).toBeDefined();
    expect(spfDetection?.severity).toBe('high');
    expect(spfDetection?.emailId).toBe(emailId);
  });

  it('CorrelationEngine correctly computes correlation weights for IOCs', async () => {
    // Add two observations for a high-weight indicator (e.g. SHA-256)
    const iocVal = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
    
    // Insert indicator
    await db.iocs.put({
      id: 'ind-1',
      type: 'sha256',
      normalizedValue: iocVal,
      displayValue: iocVal,
      observationCount: 2,
      firstSeen: new Date(),
      lastSeen: new Date()
    });

    await db.iocObservations.bulkPut([
      { id: 'obs-1', indicatorId: 'ind-1', emailId: 'msg-1', source: 'header', observedAt: new Date() },
      { id: 'obs-2', indicatorId: 'ind-1', emailId: 'msg-2', source: 'header', observedAt: new Date() }
    ]);
    
    // Add fake emails so totalEmails > 0
    await db.emails.bulkPut([
      { id: 'msg-1', date: new Date().toISOString() } as unknown as Email,
      { id: 'msg-2', date: new Date().toISOString() } as unknown as Email,
      { id: 'msg-3', date: new Date().toISOString() } as unknown as Email,
    ]);
    
    const correlations = await CorrelationEngine.runCorrelation(caseId);
    
    expect(correlations.length).toBe(1); // One correlation edge between msg-1 and msg-2
    expect(correlations[0].sourceEmailId).toBe('msg-1');
    expect(correlations[0].targetEmailId).toBe('msg-2');
    expect(correlations[0].sharedIndicators[0].value).toContain(iocVal);
    expect(correlations[0].strength).toBe('HIGH');
  });
});
