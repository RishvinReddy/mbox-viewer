import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { GitCompare, Search, ArrowRightLeft } from 'lucide-react';
import type { Email } from '@/types';

export function CompareAnalysis() {
  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];
  
  const [leftId, setLeftId] = useState<string | null>(null);
  const [rightId, setRightId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const filteredEmails = useMemo(() => {
    if (!search) return emails;
    const lower = search.toLowerCase();
    return emails.filter(e => 
      (e.subject || '').toLowerCase().includes(lower) || 
      (e.from?.address || '').toLowerCase().includes(lower)
    );
  }, [emails, search]);

  const leftEmail = useMemo(() => emails.find(e => e.id === leftId), [emails, leftId]);
  const rightEmail = useMemo(() => emails.find(e => e.id === rightId), [emails, rightId]);

  const renderEmailSelector = (side: 'left' | 'right', currentId: string | null) => (
    <div className="flex flex-col h-full bg-card border border-border/50 rounded-lg overflow-hidden">
      {!currentId ? (
        <div className="p-4 flex flex-col h-full">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search to select..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-background border border-border/50 rounded-md py-2 pl-9 pr-4 text-sm focus:outline-none focus:border-primary"
            />
          </div>
          <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-2">
            {filteredEmails.slice(0, 50).map(email => (
              <button
                key={email.id}
                onClick={() => side === 'left' ? setLeftId(email.id) : setRightId(email.id)}
                className="w-full text-left p-3 rounded border border-border/20 bg-background/50 hover:bg-muted/10 hover:border-primary/50 transition-colors text-xs"
              >
                <div className="font-bold truncate mb-1 text-foreground">{email.subject || '(No Subject)'}</div>
                <div className="flex justify-between text-muted-foreground">
                  <span className="truncate pr-4">{email.from?.address}</span>
                  <span className="shrink-0">{email.date ? new Date(email.date).toLocaleDateString() : 'Unknown Date'}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 bg-muted/20 border-b border-border/40 flex justify-between items-start">
            <div className="min-w-0 flex-1">
              <h3 className="font-bold text-sm text-foreground truncate mb-1">
                {(side === 'left' ? leftEmail : rightEmail)?.subject || '(No Subject)'}
              </h3>
              <div className="text-xs text-muted-foreground truncate">
                From: {(side === 'left' ? leftEmail : rightEmail)?.from?.address}
              </div>
            </div>
            <button
              onClick={() => side === 'left' ? setLeftId(null) : setRightId(null)}
              className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 ml-4 shrink-0"
            >
              Change
            </button>
          </div>
          
          {/* Content (Headers) */}
          <div className="flex-1 p-4 overflow-y-auto custom-scrollbar font-mono text-[10px] space-y-2">
            {(side === 'left' ? leftEmail : rightEmail)?.headers.map((h, i) => (
              <div key={i} className="break-all border-b border-border/10 pb-2">
                <span className="text-primary font-bold">{h.key}:</span>{' '}
                <span className="text-muted-foreground">{h.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="p-6 max-w-full h-full mx-auto flex flex-col font-mono min-h-0">
      <div className="flex justify-between items-end mb-6 shrink-0">
        <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground">COMPARE_RECORDS</h1>
        <p className="text-xs text-muted-foreground bg-muted/20 px-3 py-1.5 rounded border border-border/50 uppercase tracking-widest">
          SIDE-BY-SIDE HEADER DIFF
        </p>
      </div>

      <div className="flex-1 min-h-0 flex gap-4">
        <div className="flex-1 min-w-0">
          {renderEmailSelector('left', leftId)}
        </div>
        
        <div className="flex items-center justify-center shrink-0 w-8">
          <ArrowRightLeft className="w-5 h-5 text-muted-foreground opacity-50" />
        </div>

        <div className="flex-1 min-w-0">
          {renderEmailSelector('right', rightId)}
        </div>
      </div>
    </div>
  );
}
