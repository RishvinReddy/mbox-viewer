import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { db } from '../db';
import { processIocCandidate } from '../ioc-extractor';

describe('IOC Extraction Engine', () => {
  beforeEach(async () => {
    await db.iocs.clear();
    await db.iocObservations.clear();
  });

  it('normalizes domains and deduplicates observations', async () => {
    const emailId = 'test-email-1';
    const date = new Date('2026-07-22T00:00:00Z');

    // Simulate same domain from different sources
    await processIocCandidate('domain', 'EXAMPLE.COM', emailId, 'header', 'From Domain', date);
    await processIocCandidate('domain', 'example.com.', emailId, 'body', 'Text URL Domain', date);
    await processIocCandidate('domain', 'example.com', emailId, 'routing', 'Received Domain', date);

    const iocs = await db.iocs.toArray();
    expect(iocs.length).toBe(1);
    expect(iocs[0].normalizedValue).toBe('example.com');
    expect(iocs[0].observationCount).toBe(3);

    const observations = await db.iocObservations.toArray();
    expect(observations.length).toBe(3);
    expect(observations.map(o => o.source)).toContain('header');
    expect(observations.map(o => o.source)).toContain('body');
    expect(observations.map(o => o.source)).toContain('routing');
  });

  it('auto-extracts domain from valid URLs', async () => {
    const emailId = 'test-email-2';
    const date = new Date('2026-07-22T00:00:00Z');

    await processIocCandidate('url', 'HTTPS://Example.COM/path/to/login', emailId, 'body', 'Text URL', date);

    const iocs = await db.iocs.toArray();
    
    // Should have both URL and auto-extracted domain
    expect(iocs.length).toBe(2);
    
    const urlIoc = iocs.find(i => i.type === 'url');
    expect(urlIoc?.normalizedValue).toBe('https://example.com/path/to/login');
    
    const domainIoc = iocs.find(i => i.type === 'domain');
    expect(domainIoc?.normalizedValue).toBe('example.com');
  });

  it('normalizes emails', async () => {
    const emailId = 'test-email-3';
    
    await processIocCandidate('email', 'Alice@Example.COM', emailId, 'header', 'From', null);
    
    const iocs = await db.iocs.toArray();
    expect(iocs.length).toBe(1);
    expect(iocs[0].normalizedValue).toBe('alice@example.com');
    // Display value should retain original casing
    expect(iocs[0].displayValue).toBe('Alice@Example.COM');
  });

  it('strips angle brackets from message-ids', async () => {
    const emailId = 'test-email-4';
    
    await processIocCandidate('message-id', '<abc-123@example.com>', emailId, 'header', 'Message-ID', null);
    
    const iocs = await db.iocs.toArray();
    expect(iocs.length).toBe(1);
    expect(iocs[0].normalizedValue).toBe('abc-123@example.com');
  });
});
