import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Network } from 'lucide-react';

export function RelationshipAnalysis() {
  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];

  const { matrix, senders, recipients, maxCount } = useMemo(() => {
    // 1. Collect all sender -> recipient links
    const linkMap = new Map<string, number>();
    const senderSet = new Set<string>();
    const recipientSet = new Set<string>();
    let max = 0;

    emails.forEach(email => {
      const from = email.from?.address;
      if (!from) return;

      senderSet.add(from);

      const toAddresses = [
        ...(email.to || []).map(t => t.address),
        ...(email.cc || []).map(c => c.address),
      ].filter(Boolean) as string[];

      toAddresses.forEach(to => {
        recipientSet.add(to);
        const key = `${from}|${to}`;
        const count = (linkMap.get(key) || 0) + 1;
        linkMap.set(key, count);
        if (count > max) max = count;
      });
    });

    // 2. Sort senders and recipients by total volume
    const sortedSenders = Array.from(senderSet).sort((a, b) => {
      let aCount = 0, bCount = 0;
      linkMap.forEach((v, k) => {
        if (k.startsWith(a + '|')) aCount += v;
        if (k.startsWith(b + '|')) bCount += v;
      });
      return bCount - aCount;
    }).slice(0, 30); // Top 30 senders for the matrix

    const sortedRecipients = Array.from(recipientSet).sort((a, b) => {
      let aCount = 0, bCount = 0;
      linkMap.forEach((v, k) => {
        if (k.endsWith('|' + a)) aCount += v;
        if (k.endsWith('|' + b)) bCount += v;
      });
      return bCount - aCount;
    }).slice(0, 30); // Top 30 recipients for the matrix

    return { 
      matrix: linkMap, 
      senders: sortedSenders, 
      recipients: sortedRecipients,
      maxCount: max 
    };
  }, [emails]);

  if (senders.length === 0 || recipients.length === 0) {
    return (
      <div className="p-6 max-w-6xl mx-auto flex flex-col items-center justify-center h-full text-muted-foreground opacity-50 font-mono">
        <Network className="w-16 h-16 mb-4 opacity-20" />
        <h2 className="text-xl font-bold tracking-widest uppercase mb-2">NO_DATA</h2>
        <p className="text-sm">Not enough data to build relationship matrix.</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-full mx-auto space-y-6 font-mono overflow-auto">
      <div className="flex justify-between items-end mb-8">
        <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground">RELATIONSHIP_MATRIX</h1>
        <div className="text-xs text-muted-foreground bg-muted/20 px-3 py-1.5 rounded border border-border/50">
          Showing Top {senders.length} Senders × {recipients.length} Recipients
        </div>
      </div>

      <div className="relative inline-block border border-border/30 bg-card rounded-lg overflow-hidden p-4">
        <div className="flex">
          {/* Top-left empty corner */}
          <div className="w-48 shrink-0"></div>
          
          {/* Column headers (Recipients) */}
          <div className="flex">
            {recipients.map((recipient, i) => (
              <div 
                key={`col-${i}`} 
                className="w-8 flex items-end justify-center pb-2"
              >
                <div 
                  className="text-[9px] text-muted-foreground whitespace-nowrap -rotate-90 origin-bottom-left truncate w-32"
                  title={recipient}
                >
                  {recipient}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Matrix Body */}
        <div>
          {senders.map((sender, rowIdx) => (
            <div key={`row-${rowIdx}`} className="flex items-center hover:bg-muted/10 transition-colors">
              {/* Row header (Sender) */}
              <div 
                className="w-48 shrink-0 text-right pr-4 text-[10px] text-muted-foreground truncate"
                title={sender}
              >
                {sender}
              </div>

              {/* Cells */}
              <div className="flex">
                {recipients.map((recipient, colIdx) => {
                  const key = `${sender}|${recipient}`;
                  const count = matrix.get(key) || 0;
                  const intensity = count === 0 ? 0 : Math.max(0.1, count / maxCount);
                  
                  return (
                    <div 
                      key={`cell-${rowIdx}-${colIdx}`} 
                      className="w-8 h-8 flex items-center justify-center border-[0.5px] border-border/10 group relative"
                      title={`${sender} → ${recipient} (${count} emails)`}
                    >
                      {count > 0 && (
                        <div 
                          className="w-full h-full bg-primary transition-opacity"
                          style={{ opacity: intensity }}
                        />
                      )}
                      {count > 0 && (
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-background/80 text-[9px] font-bold text-foreground">
                          {count}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
