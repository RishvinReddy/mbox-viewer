import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { MessageSquare, Users, Clock, GitCommit } from 'lucide-react';
import { format } from 'date-fns';
import { useMailVaultStore } from '@/store';
import type { Email } from '@/types';

interface ThreadData {
  id: string;
  subject: string;
  emails: Email[];
  participants: Set<string>;
  messageCount: number;
  startDate: Date;
  lastDate: Date;
}

export function ThreadAnalysis() {
  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];
  const { setSelectedEmailId, setViewMode } = useMailVaultStore();
  const [filter, setFilter] = useState<'ALL' | 'LONG' | 'MULTI_PARTY'>('ALL');

  const { threads, stats } = useMemo(() => {
    const threadMap = new Map<string, ThreadData>();
    let multiPartyCount = 0;
    let longThreadCount = 0;

    emails.forEach(email => {
      // Group by explicit threadId, fallback to normalized subject
      let tid = email.threadId;
      if (!tid) {
        const subj = email.subject || '';
        tid = subj.replace(/^(re|fwd|fw|aw):\s*/i, '').trim().toLowerCase() || 'no-subject';
      }

      const existing = threadMap.get(tid) || {
        id: tid,
        subject: email.subject?.replace(/^(re|fwd|fw|aw):\s*/i, '').trim() || '(No Subject)',
        emails: [],
        participants: new Set<string>(),
        messageCount: 0,
        startDate: new Date(8640000000000000), // Max date
        lastDate: new Date(-8640000000000000), // Min date
      };

      existing.emails.push(email);
      existing.messageCount++;
      
      if (email.from?.address) existing.participants.add(email.from.address.toLowerCase());
      email.to.forEach(t => t.address && existing.participants.add(t.address.toLowerCase()));
      email.cc?.forEach(c => c.address && existing.participants.add(c.address.toLowerCase()));

      const d = email.date ? new Date(email.date) : null;
      if (d) {
        if (d < existing.startDate) existing.startDate = d;
        if (d > existing.lastDate) existing.lastDate = d;
      }

      threadMap.set(tid, existing);
    });

    const threadList = Array.from(threadMap.values())
      .filter(t => t.messageCount > 1) // Only show actual threads (2+ messages)
      .sort((a, b) => b.messageCount - a.messageCount);

    threadList.forEach(t => {
      if (t.messageCount >= 5) longThreadCount++;
      if (t.participants.size >= 3) multiPartyCount++;
      
      // Sort emails chronologically within the thread
      t.emails.sort((a, b) => {
        const da = a.date ? new Date(a.date).getTime() : 0;
        const db = b.date ? new Date(b.date).getTime() : 0;
        return da - db;
      });
    });

    return { 
      threads: threadList, 
      stats: { total: threadList.length, long: longThreadCount, multi: multiPartyCount } 
    };
  }, [emails]);

  const filteredThreads = useMemo(() => {
    switch (filter) {
      case 'LONG': return threads.filter(t => t.messageCount >= 5);
      case 'MULTI_PARTY': return threads.filter(t => t.participants.size >= 3);
      default: return threads;
    }
  }, [threads, filter]);

  const handleOpenEmail = (emailId: string) => {
    setSelectedEmailId(emailId);
    setViewMode('inbox');
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 font-mono">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground">THREAD_ANALYSIS</h1>
          <p className="text-xs text-muted-foreground uppercase mt-1 tracking-wider">
            {stats.total} Conversations • {stats.long} Long Threads • {stats.multi} Multi-Party
          </p>
        </div>
        
        <div className="flex gap-2">
          {['ALL', 'LONG', 'MULTI_PARTY'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-3 py-1 text-xs tracking-widest uppercase border rounded transition-colors flex items-center gap-2 ${
                filter === f 
                  ? 'bg-primary/20 text-primary border-primary/50' 
                  : 'bg-transparent border-border/40 text-muted-foreground hover:bg-muted/20'
              }`}
            >
              {f === 'LONG' && <GitCommit className="w-3.5 h-3.5" />}
              {f === 'MULTI_PARTY' && <Users className="w-3.5 h-3.5" />}
              {f === 'ALL' && <MessageSquare className="w-3.5 h-3.5" />}
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredThreads.slice(0, 50).map(thread => (
          <div key={thread.id} className="bg-card border border-border/50 rounded-lg p-4 flex flex-col h-[280px] shadow-sm hover:border-primary/50 transition-colors group">
            <div className="mb-3 shrink-0">
              <h3 className="font-bold text-sm text-foreground line-clamp-2 leading-tight group-hover:text-primary transition-colors" title={thread.subject}>
                {thread.subject}
              </h3>
            </div>
            
            <div className="flex flex-wrap gap-2 mb-4 shrink-0">
              <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
                <MessageSquare className="w-3 h-3" /> {thread.messageCount} Msgs
              </span>
              <span className="text-[10px] bg-muted/50 text-muted-foreground border border-border/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Users className="w-3 h-3" /> {thread.participants.size} Actors
              </span>
              <span className="text-[10px] bg-muted/50 text-muted-foreground border border-border/40 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Clock className="w-3 h-3" /> 
                {thread.startDate.getTime() !== 8640000000000000 ? format(thread.startDate, 'MMM d') : 'Unknown'}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar bg-background/50 rounded border border-border/20 p-2 space-y-1.5">
              {thread.emails.map((email, idx) => (
                <button
                  key={email.id}
                  onClick={() => handleOpenEmail(email.id)}
                  className="w-full text-left p-2 rounded bg-card border border-border/40 hover:border-primary/50 hover:bg-muted/10 transition-colors flex flex-col gap-1 group/item"
                >
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-bold text-foreground/80 group-hover/item:text-primary truncate pr-2">
                      {email.from?.address?.split('@')[0]}
                    </span>
                    <span className="text-muted-foreground shrink-0">
                      {email.date ? format(new Date(email.date), 'MM/dd') : ''}
                    </span>
                  </div>
                  <div className="text-[9px] text-muted-foreground line-clamp-1">
                    {email.text ? email.text.substring(0, 60) + '...' : '(No snippet)'}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
        
        {filteredThreads.length === 0 && (
          <div className="col-span-full p-12 text-center text-muted-foreground opacity-50 italic bg-card border border-border/50 rounded-lg">
            No threads match the selected filter.
          </div>
        )}
      </div>
      
      {filteredThreads.length > 50 && (
        <div className="text-xs text-center text-muted-foreground bg-muted/10 border border-border/20 rounded py-3">
          Showing top 50 of {filteredThreads.length} threads.
        </div>
      )}
    </div>
  );
}
