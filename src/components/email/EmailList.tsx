import { useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useVirtualizer } from '@tanstack/react-virtual';
import { db } from '@/lib/db';
import { useMailVaultStore } from '@/store';
import { format } from 'date-fns';
import { Download, ArrowDownUp } from 'lucide-react';
import { getBenchmarkObserver } from '@/lib/benchmarks/core/observer';

export function EmailList() {
  const { selectedEmailId, setSelectedEmailId, searchQuery, viewMode } = useMailVaultStore();
  
  const emails = useLiveQuery(
    async () => {
      const startPerf = typeof performance !== 'undefined' ? performance.now() : Date.now();
      let query = db.emails.orderBy('date').reverse();
      
      let results = await query.toArray();

      if (viewMode === 'evidence') {
        const { activeCaseId } = useMailVaultStore.getState();
        if (activeCaseId) {
          const evidenceItems = await db.evidence
            .where('caseId')
            .equals(activeCaseId)
            .and(e => e.type === 'email')
            .toArray();
          const evidenceIds = new Set(evidenceItems.map(e => e.itemId));
          results = results.filter(e => evidenceIds.has(e.id));
        } else {
          // If no active case, show empty
          results = [];
        }
      } else if (viewMode === 'attachments') {
        results = results.filter(e => e.hasAttachments);
      }

      if (searchQuery) {
        // Parse advanced operators
        const lowerQ = searchQuery.toLowerCase();
        
        const hasAttachment = lowerQ.includes('has:attachment');
        const fromMatch = lowerQ.match(/from:([^\s]+)/);
        const toMatch = lowerQ.match(/to:([^\s]+)/);
        const domainMatch = lowerQ.match(/domain:([^\s]+)/);
        const afterMatch = lowerQ.match(/after:(\d{4}-\d{2}-\d{2})/);
        const beforeMatch = lowerQ.match(/before:(\d{4}-\d{2}-\d{2})/);
        
        // Strip operators to get raw generic search string
        const textSearch = lowerQ
          .replace(/from:[^\s]+/, '')
          .replace(/to:[^\s]+/, '')
          .replace(/domain:[^\s]+/, '')
          .replace(/after:[^\s]+/, '')
          .replace(/before:[^\s]+/, '')
          .replace(/has:attachment/, '')
          .trim();

        results = results.filter(e => {
          if (hasAttachment && !e.hasAttachments) return false;
          if (fromMatch && !e.from?.address.toLowerCase().includes(fromMatch[1])) return false;
          if (toMatch && !e.to?.some(t => t.address.toLowerCase().includes(toMatch[1]))) return false;
          if (domainMatch && !(e.from?.address.toLowerCase().includes(`@${domainMatch[1]}`))) return false;
          
          if (afterMatch) {
            const afterDate = new Date(afterMatch[1]).getTime();
            if (!e.date || new Date(e.date).getTime() < afterDate) return false;
          }
          if (beforeMatch) {
            const beforeDate = new Date(beforeMatch[1]).getTime();
            if (!e.date || new Date(e.date).getTime() > beforeDate) return false;
          }

          if (textSearch) {
            const matchText = 
              e.from?.address.toLowerCase().includes(textSearch) ||
              e.from?.name?.toLowerCase().includes(textSearch) ||
              e.subject?.toLowerCase().includes(textSearch);
            if (!matchText) return false;
          }
          
          return true;
        });
      }

      if (searchQuery) {
        const durationMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startPerf;
        const benchmarkEnabled = useMailVaultStore.getState().benchmarkMode;
        if (benchmarkEnabled) {
          const observer = getBenchmarkObserver(true);
          observer.recordSearch(durationMs, results.length, results.length, 'keyword_filter');
        }
      }

      return results;
    },
    [searchQuery, viewMode],
    []
  );

  const parentRef = useRef<HTMLDivElement>(null);

  const rowVirtualizer = useVirtualizer({
    count: emails.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 85,
    overscan: 10,
  });

  return (
    <div className="h-full flex flex-col bg-background font-mono overflow-hidden">
      <div className="p-4 border-b border-border/40 text-xs font-bold tracking-widest text-muted-foreground uppercase flex items-center justify-between shrink-0">
        <span className="opacity-70">RECORD_INDEX</span>
        <div className="flex items-center gap-3 opacity-50">
          <Download className="w-4 h-4 cursor-pointer hover:text-primary transition-colors" />
          <ArrowDownUp className="w-4 h-4 cursor-pointer hover:text-primary transition-colors" />
        </div>
      </div>
      
      <div ref={parentRef} className="flex-1 overflow-auto custom-scrollbar">
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
          }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const email = emails[virtualRow.index];
            if (!email) return null;
            
            const isSelected = email.id === selectedEmailId;
            const senderName = email.from?.name || email.from?.address?.split('@')[0] || 'Unknown';

            return (
              <div
                key={virtualRow.index}
                className={`absolute top-0 left-0 w-full cursor-pointer border-b border-border/40 p-4 transition-all group ${isSelected ? 'bg-primary/5' : 'hover:bg-muted/30'}`}
                style={{
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
                onClick={() => setSelectedEmailId(email.id)}
              >
                <div className="flex flex-col h-full justify-center">
                  <div className="flex justify-between items-baseline mb-1 gap-2">
                    <span className={`font-bold truncate text-[11px] flex-1 flex items-center gap-1 ${isSelected ? 'text-primary' : 'text-foreground/90'}`}>
                      {senderName}
                      {email.parserStatus !== 'success' && (
                        <span className="text-orange-500 shrink-0" title="Parser Diagnostics available">⚠</span>
                      )}
                    </span>
                    <span className={`text-[9px] whitespace-nowrap opacity-50 ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}>
                      {email.date ? format(new Date(email.date), 'MMM d, yyyy, h:mm a') : 'Unknown Date'}
                    </span>
                  </div>
                  
                  <div className={`text-[11px] font-bold mb-1 truncate ${isSelected ? 'text-foreground' : 'text-foreground/80'}`}>
                    {email.subject || '(No Subject)'}
                  </div>
                  
                  <p className={`text-[10px] truncate leading-tight opacity-50 ${isSelected ? 'text-foreground/80' : 'text-muted-foreground'}`}>
                    {email.text ? email.text.substring(0, 100) : 'No preview available...'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
