import { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronRight } from 'lucide-react';
import type { Email } from '@/types';

interface HeadersTabProps {
  email: Email;
}

export function HeadersTab({ email }: HeadersTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    GENERAL: true,
    DELIVERY: true,
    AUTHENTICATION: true,
    GMAIL: true,
    MIME: true,
    OTHER: true
  });

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  const headers = email.headers || [];

  const categories = useMemo(() => {
    const generalKeys = ['from', 'to', 'cc', 'bcc', 'subject', 'date', 'message-id', 'reply-to'];
    const deliveryKeys = ['delivered-to', 'return-path', 'received', 'x-original-to', 'envelope-to'];
    const authKeys = ['authentication-results', 'arc-authentication-results', 'received-spf', 'dkim-signature', 'arc-seal', 'arc-message-signature', 'x-google-dkim-signature'];
    const gmailKeys = ['x-gm-thrid', 'x-gmail-labels', 'x-gm-message-state'];
    const mimeKeys = ['mime-version', 'content-type', 'content-disposition', 'content-transfer-encoding', 'content-id'];

    const categorized: Record<string, { key: string, value: string }[]> = {
      GENERAL: [],
      DELIVERY: [],
      AUTHENTICATION: [],
      GMAIL: [],
      MIME: [],
      OTHER: []
    };

    headers.forEach(h => {
      if (!h.key.includes(searchQuery.toLowerCase()) && !h.value.toLowerCase().includes(searchQuery.toLowerCase())) {
        return;
      }

      if (generalKeys.includes(h.key)) categorized.GENERAL.push(h);
      else if (deliveryKeys.includes(h.key)) categorized.DELIVERY.push(h);
      else if (authKeys.includes(h.key)) categorized.AUTHENTICATION.push(h);
      else if (gmailKeys.includes(h.key)) categorized.GMAIL.push(h);
      else if (mimeKeys.includes(h.key)) categorized.MIME.push(h);
      else categorized.OTHER.push(h);
    });

    return categorized;
  }, [headers, searchQuery]);

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">
      
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search headers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-background border border-border/50 rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 transition-shadow"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
          <kbd className="px-1.5 py-0.5 bg-muted/30 border border-border/40 rounded">⌘F</kbd>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {Object.entries(categories).map(([categoryName, items]) => {
          if (items.length === 0) return null;
          
          const isExpanded = expandedCategories[categoryName];

          // To handle duplicate headers with indices (e.g. Received (6))
          // We can group them by key to count occurrences
          const keyCounts: Record<string, number> = {};
          items.forEach(item => {
            keyCounts[item.key] = (keyCounts[item.key] || 0) + 1;
          });

          // But we want to preserve exact order, so we'll just track indices dynamically while mapping
          const currentKeyIndex: Record<string, number> = {};

          return (
            <div key={categoryName} className="bg-card border border-border/40 rounded overflow-hidden">
              <button 
                onClick={() => toggleCategory(categoryName)}
                className="w-full flex items-center justify-between p-3 bg-muted/10 hover:bg-muted/20 transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  {isExpanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                  <span className="text-xs font-bold tracking-widest text-foreground/80">{categoryName}</span>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground/70 bg-muted/30 px-2 py-0.5 rounded-full">{items.length}</span>
              </button>
              
              {isExpanded && (
                <div className="flex flex-col">
                  {items.map((item, idx) => {
                    const totalCount = keyCounts[item.key];
                    currentKeyIndex[item.key] = (currentKeyIndex[item.key] || 0) + 1;
                    const indexStr = totalCount > 1 ? ` #${currentKeyIndex[item.key]}` : '';

                    return (
                      <div key={idx} className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-2 md:gap-4 p-3 border-t border-border/20 text-sm hover:bg-muted/5 transition-colors">
                        <div className="font-medium text-foreground/80 flex items-start gap-1">
                          {item.key}
                          {indexStr && <span className="text-[10px] text-muted-foreground font-mono mt-0.5">{indexStr}</span>}
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground break-all whitespace-pre-wrap">
                          {item.value}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
        
        {headers.length > 0 && Object.values(categories).every(items => items.length === 0) && (
          <div className="text-center p-8 text-muted-foreground text-sm border border-border/40 border-dashed rounded-lg">
            No headers match "{searchQuery}"
          </div>
        )}
      </div>
    </div>
  );
}
