import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Network, Send, Inbox as InboxIcon } from 'lucide-react';
import { useMemo } from 'react';

export function CommunicationAnalysis() {
  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];

  const { topSenders, topRecipients } = useMemo(() => {
    const senders = new Map<string, number>();
    const recipients = new Map<string, number>();

    emails.forEach(email => {
      // Senders
      if (email.from?.address) {
        senders.set(email.from.address, (senders.get(email.from.address) || 0) + 1);
      }
      
      // Recipients
      email.to?.forEach(to => {
        if (to.address) {
          recipients.set(to.address, (recipients.get(to.address) || 0) + 1);
        }
      });
      email.cc?.forEach(cc => {
        if (cc.address) {
          recipients.set(cc.address, (recipients.get(cc.address) || 0) + 1);
        }
      });
    });

    return {
      topSenders: Array.from(senders.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10),
      topRecipients: Array.from(recipients.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10),
    };
  }, [emails]);

  const maxSenderCount = topSenders[0]?.[1] || 1;
  const maxRecipientCount = topRecipients[0]?.[1] || 1;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 font-mono">
      <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground mb-6">COMMUNICATION_ANALYSIS</h1>

      <div className="grid grid-cols-2 gap-8">
        {/* Top Senders */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold tracking-widest uppercase text-primary border-b border-primary/20 pb-2 flex items-center gap-2">
            <Send className="w-4 h-4" />
            TOP SENDERS
          </h2>
          <div className="space-y-3">
            {topSenders.map(([address, count]) => (
              <div key={address} className="text-xs">
                <div className="flex justify-between mb-1">
                  <span className="truncate pr-4 text-muted-foreground">{address}</span>
                  <span className="font-bold text-foreground">{count}</span>
                </div>
                <div className="h-1.5 w-full bg-muted/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary/60" 
                    style={{ width: `${(count / maxSenderCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            {topSenders.length === 0 && (
              <div className="text-muted-foreground opacity-50 text-xs italic">No sender data available.</div>
            )}
          </div>
        </div>

        {/* Top Recipients */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold tracking-widest uppercase text-emerald-500 border-b border-emerald-500/20 pb-2 flex items-center gap-2">
            <InboxIcon className="w-4 h-4" />
            TOP RECIPIENTS
          </h2>
          <div className="space-y-3">
            {topRecipients.map(([address, count]) => (
              <div key={address} className="text-xs">
                <div className="flex justify-between mb-1">
                  <span className="truncate pr-4 text-muted-foreground">{address}</span>
                  <span className="font-bold text-foreground">{count}</span>
                </div>
                <div className="h-1.5 w-full bg-muted/20 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500/60" 
                    style={{ width: `${(count / maxRecipientCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            {topRecipients.length === 0 && (
              <div className="text-muted-foreground opacity-50 text-xs italic">No recipient data available.</div>
            )}
          </div>
        </div>
      </div>

      {/* Network Overview Placeholder */}
      <div className="mt-8 space-y-4">
        <h2 className="text-sm font-bold tracking-widest uppercase text-muted-foreground border-b border-border/40 pb-2 flex items-center gap-2">
          <Network className="w-4 h-4" />
          RELATIONSHIP GRAPH
        </h2>
        <div className="h-64 bg-card/50 border border-border/30 rounded-lg flex flex-col items-center justify-center text-muted-foreground opacity-50">
          <Network className="w-12 h-12 mb-3 opacity-20" />
          <div className="text-xs uppercase tracking-widest font-bold">NODE-EDGE VISUALIZATION</div>
          <div className="text-[10px] opacity-70 mt-1">Select Relationships tab for interactive graph</div>
        </div>
      </div>
    </div>
  );
}
