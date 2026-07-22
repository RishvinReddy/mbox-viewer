import { useState } from 'react';
import { SafeEmailFrame } from './SafeEmailFrame';
import { AttachmentList } from './AttachmentList';
import type { Email } from '@/types';

interface MessageTabProps {
  email: Email;
}

export function MessageTab({ email }: MessageTabProps) {
  const [viewMode, setViewMode] = useState<'html' | 'text'>(email.html ? 'html' : 'text');

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between border-b border-border/40 pb-4">
        <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
          Message Body
        </div>
        
        <div className="flex bg-muted/20 border border-border/40 rounded overflow-hidden">
          <button 
            onClick={() => setViewMode('html')}
            disabled={!email.html}
            className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
              viewMode === 'html' 
                ? 'bg-primary/10 text-primary' 
                : !email.html 
                  ? 'text-muted-foreground/30 cursor-not-allowed'
                  : 'text-muted-foreground hover:bg-muted/30'
            }`}
          >
            HTML {!email.html && '(Unavailable)'}
          </button>
          <div className="w-px bg-border/40"></div>
          <button 
            onClick={() => setViewMode('text')}
            disabled={!email.text}
            className={`px-3 py-1 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
              viewMode === 'text' 
                ? 'bg-primary/10 text-primary' 
                : !email.text
                  ? 'text-muted-foreground/30 cursor-not-allowed'
                  : 'text-muted-foreground hover:bg-muted/30'
            }`}
          >
            Plain Text
          </button>
        </div>
      </div>

      <div className="min-h-[400px]">
        {viewMode === 'html' && email.html ? (
          <SafeEmailFrame html={email.html} />
        ) : viewMode === 'text' && email.text ? (
          <pre className="whitespace-pre-wrap font-mono text-sm text-foreground/80 leading-relaxed bg-muted/10 p-6 rounded border border-border/40">
            {email.text}
          </pre>
        ) : (
          <div className="flex items-center justify-center h-[400px] text-muted-foreground bg-muted/5 rounded border border-border/40 border-dashed">
            No message body available.
          </div>
        )}
      </div>

      <AttachmentList emailId={email.id} />
    </div>
  );
}
