import { db } from '@/lib/db';
import type { IndicatorObservation, Indicator } from '@/types';

export interface CorrelationRelationship {
  sourceEmailId: string;
  targetEmailId: string;
  strength: 'HIGH' | 'MEDIUM' | 'LOW';
  sharedIndicators: {
    indicatorId: string;
    type: string;
    value: string;
    strength: 'HIGH' | 'MEDIUM' | 'LOW';
  }[];
}

export class CorrelationEngine {
  static async runCorrelation(caseId: string): Promise<CorrelationRelationship[]> {
    const observations = await db.iocObservations.toArray();
    const indicators = await db.iocs.toArray();
    
    // Quick lookup for indicators
    const indicatorMap = new Map<string, Indicator>();
    for (const ind of indicators) {
      indicatorMap.set(ind.id, ind);
    }

    // Map emails to the indicators they possess
    const emailToIndicators = new Map<string, Set<string>>();
    // Map indicators to the emails that possess them
    const indicatorToEmails = new Map<string, Set<string>>();

    for (const obs of observations) {
      if (!emailToIndicators.has(obs.emailId)) {
        emailToIndicators.set(obs.emailId, new Set());
      }
      emailToIndicators.get(obs.emailId)!.add(obs.indicatorId);

      if (!indicatorToEmails.has(obs.indicatorId)) {
        indicatorToEmails.set(obs.indicatorId, new Set());
      }
      indicatorToEmails.get(obs.indicatorId)!.add(obs.emailId);
    }

    const relationships = new Map<string, CorrelationRelationship>();
    const totalEmails = await db.emails.count();

    for (const [indicatorId, emailIds] of indicatorToEmails.entries()) {
      const indicator = indicatorMap.get(indicatorId);
      if (!indicator || emailIds.size < 2) continue; // Need at least 2 emails to correlate

      // Calculate Indicator Rarity/Strength
      // High: SHA256, Message-ID (Wait, sharing a Message-ID across different emails usually means a reply chain, but it's strong)
      // Medium: IP, specific URL
      // Low: Generic domain (especially if observationCount is very high relative to total emails)
      
      let indicatorStrength: 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';
      
      const isRare = indicator.observationCount < (totalEmails * 0.1); // Present in less than 10% of corpus
      
      if (['sha256', 'sha1', 'md5'].includes(indicator.type)) {
        indicatorStrength = 'HIGH';
      } else if (indicator.type === 'ipv4' || indicator.type === 'ipv6') {
        indicatorStrength = isRare ? 'HIGH' : 'MEDIUM';
      } else if (indicator.type === 'url') {
        indicatorStrength = isRare ? 'HIGH' : 'MEDIUM';
      } else if (indicator.type === 'domain') {
        // e.g. google.com is low, attacker.xyz might be medium/high
        indicatorStrength = isRare ? 'MEDIUM' : 'LOW';
      } else if (indicator.type === 'email') {
        indicatorStrength = isRare ? 'HIGH' : 'MEDIUM';
      }

      // We only care about linking emails using this indicator if it's not basically ubiquitous
      if (indicatorStrength === 'LOW' && !isRare && emailIds.size > (totalEmails * 0.2)) {
        continue; // Skip noise like "google.com" appearing in 25% of emails
      }

      const emailArray = Array.from(emailIds);
      
      // Create pairs
      for (let i = 0; i < emailArray.length; i++) {
        for (let j = i + 1; j < emailArray.length; j++) {
          const e1 = emailArray[i];
          const e2 = emailArray[j];
          
          // Ensure consistent key ordering
          const key = e1 < e2 ? `${e1}::${e2}` : `${e2}::${e1}`;
          const source = e1 < e2 ? e1 : e2;
          const target = e1 < e2 ? e2 : e1;
          
          if (!relationships.has(key)) {
            relationships.set(key, {
              sourceEmailId: source,
              targetEmailId: target,
              strength: 'LOW',
              sharedIndicators: []
            });
          }

          const rel = relationships.get(key)!;
          rel.sharedIndicators.push({
            indicatorId: indicator.id,
            type: indicator.type,
            value: indicator.displayValue,
            strength: indicatorStrength
          });

          // Determine overall relationship strength
          // If any shared indicator is HIGH, relation is HIGH
          // If multiple MEDIUMs, relation is HIGH
          // If one MEDIUM, relation is MEDIUM
          // Else LOW
          
          let highCount = rel.sharedIndicators.filter(i => i.strength === 'HIGH').length;
          let mediumCount = rel.sharedIndicators.filter(i => i.strength === 'MEDIUM').length;
          
          if (highCount > 0 || mediumCount > 1) {
            rel.strength = 'HIGH';
          } else if (mediumCount === 1) {
            rel.strength = 'MEDIUM';
          } else {
            rel.strength = 'LOW';
          }
        }
      }
    }

    // Filter out purely LOW relationships to reduce noise if the graph gets too big
    return Array.from(relationships.values()).filter(r => r.strength === 'HIGH' || r.strength === 'MEDIUM');
  }
}
