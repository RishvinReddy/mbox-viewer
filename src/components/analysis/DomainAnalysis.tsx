import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Globe, ArrowRightLeft, ShieldAlert } from 'lucide-react';

export function DomainAnalysis() {
  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];
  const [filter, setFilter] = useState<'ALL' | 'SENDER' | 'RECIPIENT'>('ALL');

  const domainStats = useMemo(() => {
    const stats = new Map<string, { senderCount: number; recipientCount: number }>();

    const getDomain = (emailAddress?: string) => {
      if (!emailAddress) return null;
      const parts = emailAddress.split('@');
      if (parts.length === 2) return parts[1].toLowerCase();
      return null;
    };

    const recordDomain = (domain: string, isSender: boolean) => {
      const existing = stats.get(domain) || { senderCount: 0, recipientCount: 0 };
      if (isSender) existing.senderCount++;
      else existing.recipientCount++;
      stats.set(domain, existing);
    };

    emails.forEach(email => {
      // Sender Domain
      const senderDomain = getDomain(email.from?.address);
      if (senderDomain) {
        recordDomain(senderDomain, true);
      }

      // Recipient Domains
      const recipients = [
        ...(email.to || []),
        ...(email.cc || []),
        ...(email.bcc || [])
      ];

      recipients.forEach(r => {
        const d = getDomain(r.address);
        if (d) recordDomain(d, false);
      });
    });

    return Array.from(stats.entries()).map(([domain, counts]) => ({
      domain,
      ...counts,
      totalCount: counts.senderCount + counts.recipientCount
    })).sort((a, b) => b.totalCount - a.totalCount);
  }, [emails]);

  const filteredStats = useMemo(() => {
    switch (filter) {
      case 'SENDER':
        return domainStats.filter(d => d.senderCount > 0).sort((a, b) => b.senderCount - a.senderCount);
      case 'RECIPIENT':
        return domainStats.filter(d => d.recipientCount > 0).sort((a, b) => b.recipientCount - a.recipientCount);
      default:
        return domainStats;
    }
  }, [domainStats, filter]);

  // Calculate some quick KPIs
  const uniqueDomains = domainStats.length;
  const externalDomains = domainStats.filter(d => 
    !d.domain.includes('gmail.com') && 
    !d.domain.includes('yahoo.com') && 
    !d.domain.includes('outlook.com') &&
    !d.domain.includes('hotmail.com')
  ).length;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 font-mono">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground">DOMAIN_ANALYSIS</h1>
          <p className="text-xs text-muted-foreground uppercase mt-1 tracking-wider">
            {uniqueDomains} Unique Domains • {externalDomains} Non-Major Providers
          </p>
        </div>
        
        <div className="flex gap-2">
          {['ALL', 'SENDER', 'RECIPIENT'].map(f => (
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

      <div className="bg-card border border-border/50 rounded-lg overflow-hidden shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border/40 tracking-wider">
            <tr>
              <th className="px-6 py-3 w-12"></th>
              <th className="px-6 py-3">Domain Name</th>
              <th className="px-6 py-3 w-32 text-right">Sent From</th>
              <th className="px-6 py-3 w-32 text-right">Sent To</th>
              <th className="px-6 py-3 w-32 text-right">Total Vol</th>
            </tr>
          </thead>
          <tbody>
            {filteredStats.slice(0, 100).map((stat, idx) => {
              const isMajorProvider = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'].includes(stat.domain);
              
              return (
                <tr key={stat.domain} className="border-b border-border/10 hover:bg-muted/5 transition-colors group">
                  <td className="px-6 py-3 text-center text-muted-foreground/50 text-xs">
                    {(idx + 1).toString().padStart(2, '0')}
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-2">
                      <Globe className={`w-4 h-4 ${isMajorProvider ? 'text-muted-foreground/50' : 'text-primary'}`} />
                      <span className={`font-mono ${isMajorProvider ? 'text-foreground/70' : 'text-foreground font-bold'}`}>
                        {stat.domain}
                      </span>
                      {!isMajorProvider && stat.totalCount > 10 && (
                         <span title="High volume non-major domain">
                           <ShieldAlert className="w-3.5 h-3.5 text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                         </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-3 text-right text-muted-foreground relative">
                    <span className="relative z-10">{stat.senderCount}</span>
                    {stat.senderCount > 0 && (
                      <div 
                        className="absolute right-0 top-0 bottom-0 bg-blue-500/10 z-0 border-l-2 border-blue-500" 
                        style={{ width: `${Math.max(2, (stat.senderCount / filteredStats[0].totalCount) * 100)}%` }}
                      />
                    )}
                  </td>
                  <td className="px-6 py-3 text-right text-muted-foreground relative">
                    <span className="relative z-10">{stat.recipientCount}</span>
                    {stat.recipientCount > 0 && (
                      <div 
                        className="absolute right-0 top-0 bottom-0 bg-emerald-500/10 z-0 border-l-2 border-emerald-500" 
                        style={{ width: `${Math.max(2, (stat.recipientCount / filteredStats[0].totalCount) * 100)}%` }}
                      />
                    )}
                  </td>
                  <td className="px-6 py-3 text-right font-bold text-primary">
                    {stat.totalCount}
                  </td>
                </tr>
              );
            })}
            
            {filteredStats.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground opacity-50 italic">
                  No domains match the selected filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        
        {filteredStats.length > 100 && (
          <div className="px-6 py-3 text-xs text-center text-muted-foreground bg-muted/10 border-t border-border/20">
            Showing top 100 of {filteredStats.length} domains.
          </div>
        )}
      </div>
    </div>
  );
}
