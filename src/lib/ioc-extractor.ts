import { db } from './db';
import type { IndicatorType } from '@/types';

export async function processIocCandidate(
  type: IndicatorType, 
  value: string, 
  emailId: string, 
  source: 'header' | 'body' | 'html' | 'attachment' | 'authentication' | 'routing', 
  field: string | undefined, 
  observedAt: Date | null
) {
  if (!value || value.trim() === '') return;
  
  let normalized = value.trim();
  
  // Normalization
  if (type === 'email' || type === 'domain' || type === 'hostname') {
    normalized = normalized.toLowerCase();
    // Remove trailing dots from domains
    if (normalized.endsWith('.')) normalized = normalized.slice(0, -1);
  } else if (type === 'url') {
    try {
      const u = new URL(normalized);
      normalized = u.toString();
      
      // Auto-extract domain from URL
      if (u.hostname) {
         await processIocCandidate('domain', u.hostname, emailId, source, 'URL Domain', observedAt);
      }
    } catch(e) {
      return; // Invalid URL, skip
    }
  } else if (type === 'message-id') {
    if (normalized.startsWith('<') && normalized.endsWith('>')) {
       normalized = normalized.slice(1, -1);
    }
  }

  // Find existing deduplicated record
  const existing = await db.iocs.where('normalizedValue').equals(normalized).first();
  // Double check type to prevent domain vs hostname collisions
  const isExactMatch = existing && existing.type === type;
  
  let iocId = isExactMatch ? existing.id : crypto.randomUUID();
  
  if (isExactMatch) {
    await db.iocs.update(iocId, {
      observationCount: existing.observationCount + 1,
      lastSeen: observedAt && existing.lastSeen ? (observedAt > existing.lastSeen ? observedAt : existing.lastSeen) : existing.lastSeen || observedAt,
      firstSeen: observedAt && existing.firstSeen ? (observedAt < existing.firstSeen ? observedAt : existing.firstSeen) : existing.firstSeen || observedAt,
    });
  } else {
    await db.iocs.put({
      id: iocId,
      type,
      normalizedValue: normalized,
      displayValue: value,
      firstSeen: observedAt,
      lastSeen: observedAt,
      observationCount: 1
    });
  }
  
  // Store provenance observation
  await db.iocObservations.put({
    id: crypto.randomUUID(),
    indicatorId: iocId,
    emailId,
    source,
    field,
    observedAt
  });
}
