import { useState } from 'react';
import { Tag, Search, PlusCircle, Printer, Copy, FileText, Download } from 'lucide-react';
import type { Email } from '@/types';

interface EmailActionsProps {
  email: Email;
  onTagEvidence?: () => void;
  onAddFinding?: () => void;
  onFindRelated?: () => void;
  onInspectSource?: () => void;
  onPrint?: () => void;
  onExportRaw?: () => void;
}

export function EmailActions({ 
  email, 
  onTagEvidence, 
  onAddFinding, 
  onFindRelated,
  onInspectSource,
  onPrint,
  onExportRaw
}: EmailActionsProps) {
  const [copiedKeys, setCopiedKeys] = useState<Record<string, boolean>>({});

  const handleCopy = async (key: string, value: string | null) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKeys(prev => ({ ...prev, [key]: true }));
      setTimeout(() => setCopiedKeys(prev => ({ ...prev, [key]: false })), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      <button 
        onClick={onTagEvidence}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded transition-colors text-[10px] font-bold tracking-wider"
      >
        <Tag className="w-3 h-3" />
        TAG_EVIDENCE
      </button>
      
      <button 
        onClick={onAddFinding}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/20 hover:bg-muted/40 border border-border/40 rounded transition-colors text-[10px] font-bold tracking-wider text-foreground/80"
      >
        <PlusCircle className="w-3 h-3" />
        ADD_FINDING
      </button>
      
      <button 
        onClick={onFindRelated}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/20 hover:bg-muted/40 border border-border/40 rounded transition-colors text-[10px] font-bold tracking-wider text-foreground/80"
      >
        <Search className="w-3 h-3" />
        FIND_RELATED
      </button>

      {email.originatingIp && (
        <button 
          onClick={() => handleCopy('ip', email.originatingIp || null)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/20 hover:bg-muted/40 border border-border/40 rounded transition-colors text-[10px] font-bold tracking-wider text-foreground/80"
        >
          <Copy className="w-3 h-3" />
          {copiedKeys['ip'] ? 'COPIED!' : 'COPY_IP'}
        </button>
      )}

      <button 
        onClick={() => handleCopy('sender', email.from?.address || null)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/20 hover:bg-muted/40 border border-border/40 rounded transition-colors text-[10px] font-bold tracking-wider text-foreground/80"
      >
        <Copy className="w-3 h-3" />
        {copiedKeys['sender'] ? 'COPIED!' : 'COPY_SENDER'}
      </button>

      <button 
        onClick={() => handleCopy('subject', email.subject)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/20 hover:bg-muted/40 border border-border/40 rounded transition-colors text-[10px] font-bold tracking-wider text-foreground/80"
      >
        <Copy className="w-3 h-3" />
        {copiedKeys['subject'] ? 'COPIED!' : 'COPY_SUBJECT'}
      </button>

      <button 
        onClick={() => handleCopy('msgid', email.id)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/20 hover:bg-muted/40 border border-border/40 rounded transition-colors text-[10px] font-bold tracking-wider text-foreground/80"
      >
        <Copy className="w-3 h-3" />
        {copiedKeys['msgid'] ? 'COPIED!' : 'COPY_MESSAGE_ID'}
      </button>

      <button 
        onClick={onInspectSource}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/20 hover:bg-muted/40 border border-border/40 rounded transition-colors text-[10px] font-bold tracking-wider text-foreground/80"
      >
        <Search className="w-3 h-3" />
        INSPECT_SRC
      </button>

      <button 
        onClick={onPrint}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/20 hover:bg-muted/40 border border-border/40 rounded transition-colors text-[10px] font-bold tracking-wider text-foreground/80"
      >
        <Printer className="w-3 h-3" />
        PRINT_REPORT
      </button>

      <button 
        onClick={onExportRaw}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/20 hover:bg-muted/40 border border-border/40 rounded transition-colors text-[10px] font-bold tracking-wider text-foreground/80"
      >
        <Download className="w-3 h-3" />
        EXTRACT_RAW
      </button>

      <button 
        onClick={() => handleCopy('hash', email.hash)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/20 hover:bg-muted/40 border border-border/40 rounded transition-colors text-[10px] font-bold tracking-wider text-foreground/80"
      >
        <Copy className="w-3 h-3" />
        {copiedKeys['hash'] ? 'COPIED!' : 'COPY_SHA256'}
      </button>
    </div>
  );
}
