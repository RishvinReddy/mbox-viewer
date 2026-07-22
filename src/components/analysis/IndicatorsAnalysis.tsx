import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Fingerprint, Globe, Server, Hash } from 'lucide-react';

interface Indicator {
  value: string;
  type: 'IP' | 'DOMAIN' | 'HASH';
  count: number;
}

export function IndicatorsAnalysis() {
  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];
  const attachments = useLiveQuery(() => db.attachments.toArray(), []) || [];
  const [filter, setFilter] = useState<'ALL' | 'IP' | 'DOMAIN' | 'HASH'>('ALL');

  const indicators = useMemo(() => {
    const counts = new Map<string, { type: 'IP' | 'DOMAIN' | 'HASH'; count: number }>();

    const increment = (value: string, type: 'IP' | 'DOMAIN' | 'HASH') => {
      const existing = counts.get(value);
      if (existing) {
        existing.count++;
      } else {
        counts.set(value, { type, count: 1 });
      }
    };

    // Extract IPs and Domains
    const ipRegex = /\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b/g;
    const domainRegex = /(?<=@)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

    emails.forEach(email => {
      // Look in headers
      email.headers.forEach(h => {
        if (h.key.toLowerCase() === 'received' || h.key.toLowerCase() === 'x-originating-ip') {
          const ips = h.value.match(ipRegex) || [];
          ips.forEach(ip => {
            if (ip !== '127.0.0.1' && !ip.startsWith('10.') && !ip.startsWith('192.168.')) {
              increment(ip, 'IP');
            }
          });
        }
      });

      // Sender domains
      if (email.from?.address) {
        const domainMatch = email.from.address.match(domainRegex);
        if (domainMatch) {
          increment(domainMatch[0].toLowerCase(), 'DOMAIN');
        }
      }

      // Email body IPs
      if (email.text) {
        const ips = email.text.match(ipRegex) || [];
        ips.forEach(ip => {
          if (ip !== '127.0.0.1' && !ip.startsWith('10.') && !ip.startsWith('192.168.')) {
            increment(ip, 'IP');
          }
        });
      }
    });

    // Attachment Hashes
    attachments.forEach(att => {
      if (att.sha256) {
        increment(att.sha256, 'HASH');
      }
    });

    return Array.from(counts.entries())
      .map(([value, data]) => ({ value, ...data }))
      .sort((a, b) => b.count - a.count);
  }, [emails, attachments]);

  const filteredIndicators = indicators.filter(i => filter === 'ALL' || i.type === filter);

  const getIcon = (type: string) => {
    switch (type) {
      case 'IP': return <Server className="w-4 h-4 text-blue-500" />;
      case 'DOMAIN': return <Globe className="w-4 h-4 text-emerald-500" />;
      case 'HASH': return <Hash className="w-4 h-4 text-orange-500" />;
      default: return <Fingerprint className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 font-mono">
      <div className="flex justify-between items-end">
        <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground">INDICATORS_OF_COMPROMISE</h1>
        <div className="flex gap-2">
          {['ALL', 'IP', 'DOMAIN', 'HASH'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-3 py-1 text-xs tracking-widest uppercase border rounded transition-colors ${
                filter === f 
                  ? 'bg-primary/20 text-primary border-primary/50' 
                  : 'bg-transparent border-border/40 text-muted-foreground hover:bg-muted/20'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-card border border-border/50 rounded-lg overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border/40 tracking-wider">
            <tr>
              <th className="px-6 py-3 w-16">Type</th>
              <th className="px-6 py-3">Indicator Value</th>
              <th className="px-6 py-3 w-24 text-right">Occurrences</th>
            </tr>
          </thead>
          <tbody>
            {filteredIndicators.slice(0, 50).map((ind, idx) => (
              <tr key={idx} className="border-b border-border/10 hover:bg-muted/5 transition-colors">
                <td className="px-6 py-3">{getIcon(ind.type)}</td>
                <td className="px-6 py-3 font-mono text-foreground break-all">{ind.value}</td>
                <td className="px-6 py-3 text-right font-bold text-primary">{ind.count}</td>
              </tr>
            ))}
            {filteredIndicators.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-muted-foreground opacity-50 italic">
                  No indicators found for the selected filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        {filteredIndicators.length > 50 && (
          <div className="px-6 py-3 text-xs text-center text-muted-foreground bg-muted/10 border-t border-border/20">
            Showing top 50 indicators.
          </div>
        )}
      </div>
    </div>
  );
}
