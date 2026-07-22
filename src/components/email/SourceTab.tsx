import { useState, useMemo } from 'react';
import { Search, FileText } from 'lucide-react';
import type { Email } from '@/types';

interface SourceTabProps {
  email: Email;
}

export function SourceTab({ email }: SourceTabProps) {
  const [sourceType, setSourceType] = useState<'mbox' | 'rfc822'>('mbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [wrapLines, setWrapLines] = useState(true);

  const sourceText = useMemo(() => {
    let text = '';
    
    if (sourceType === 'mbox' && email.mboxEnvelope?.raw) {
      text += email.mboxEnvelope.raw + '\r\n';
    }

    if (email.headers) {
      for (const h of email.headers) {
        text += `${h.key}: ${h.value}\r\n`;
      }
    }
    
    text += '\r\n';
    
    if (email.text) {
      text += email.text;
    } else if (email.html) {
      text += email.html;
    } else {
      text += '[No message body extracted]';
    }

    return text;
  }, [email, sourceType]);

  const highlightSearch = (text: string, query: string) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, i) => 
      part.toLowerCase() === query.toLowerCase() ? (
        <span key={i} className="bg-yellow-500/30 text-yellow-600 dark:text-yellow-400 rounded px-0.5 font-bold">
          {part}
        </span>
      ) : part
    );
  };

  return (
    <div className="flex flex-col h-[600px] animate-in fade-in duration-300">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-border/40">
        
        <div className="flex bg-muted/20 border border-border/40 rounded overflow-hidden shrink-0">
          <button 
            onClick={() => setSourceType('mbox')}
            className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
              sourceType === 'mbox' 
                ? 'bg-primary/10 text-primary' 
                : 'text-muted-foreground hover:bg-muted/30'
            }`}
          >
            Raw MBOX
          </button>
          <div className="w-px bg-border/40"></div>
          <button 
            onClick={() => setSourceType('rfc822')}
            className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
              sourceType === 'rfc822' 
                ? 'bg-primary/10 text-primary' 
                : 'text-muted-foreground hover:bg-muted/30'
            }`}
          >
            RFC822
          </button>
        </div>

        <div className="flex items-center gap-4 flex-1 justify-end">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search source..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-background border border-border/50 rounded-md pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary/50 transition-shadow"
            />
          </div>
          
          <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer shrink-0">
            <input 
              type="checkbox" 
              checked={wrapLines}
              onChange={(e) => setWrapLines(e.target.checked)}
              className="rounded border-border/50 text-primary focus:ring-primary/30"
            />
            Wrap Lines
          </label>
        </div>
      </div>

      <div className="flex-1 bg-black rounded-lg border border-border/40 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-2 z-10 opacity-50 pointer-events-none">
          <FileText className="w-6 h-6 text-white/20" />
        </div>
        <div className="w-full h-full overflow-auto p-4 custom-scrollbar">
          <pre className={`font-mono text-[11px] leading-relaxed text-green-400/90 ${wrapLines ? 'whitespace-pre-wrap word-break-all' : 'whitespace-pre'}`}>
            {highlightSearch(sourceText, searchQuery)}
          </pre>
        </div>
      </div>
      
    </div>
  );
}
