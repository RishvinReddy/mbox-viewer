import { useState } from 'react';
import { format } from 'date-fns';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { Email } from '@/types';

interface EmailIdentityHeaderProps {
  email: Email;
  displayRecipient: string;
}

export function EmailIdentityHeader({ email, displayRecipient }: EmailIdentityHeaderProps) {
  const [showDetails, setShowDetails] = useState(false);
  const senderName = email.from?.name || '';
  const senderAddress = email.from?.address || 'Unknown';

  return (
    <div className="flex flex-col mb-6 bg-background rounded-xl p-6 border border-border/40 shadow-sm relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1 h-full bg-primary/50"></div>
      
      <h1 className="text-2xl font-bold tracking-tight text-foreground/90 font-sans mb-4">
        {email.subject || '(No Subject)'}
      </h1>

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-lg uppercase shrink-0">
            {senderName ? senderName[0] : senderAddress[0] || '?'}
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-foreground/90">{senderName || senderAddress}</span>
              {senderName && <span className="text-xs text-muted-foreground opacity-70">&lt;{senderAddress}&gt;</span>}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-muted-foreground">to {displayRecipient}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <span className="text-xs font-bold text-muted-foreground mb-1">
            {email.date ? format(new Date(email.date), 'MMM d, yyyy') : 'Unknown Date'}
          </span>
          <button 
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest"
          >
            {showDetails ? 'Hide Details' : 'Show Details'}
            {showDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>
      </div>

      {showDetails && (
        <div className="mt-4 pt-4 border-t border-border/20 grid grid-cols-[100px_1fr] gap-y-2 text-[11px] font-mono">
          <span className="text-muted-foreground opacity-70">FROM</span>
          <span className="text-foreground/80">{email.from ? `${email.from.name ? `"${email.from.name}" ` : ''}<${email.from.address}>` : 'Unknown'}</span>
          
          <span className="text-muted-foreground opacity-70">TO</span>
          <span className="text-foreground/80">{email.to && email.to.length > 0 ? email.to.map(t => t.address).join(', ') : 'Unknown'}</span>
          
          {email.cc && email.cc.length > 0 && (
            <>
              <span className="text-muted-foreground opacity-70">CC</span>
              <span className="text-foreground/80">{email.cc.map(t => t.address).join(', ')}</span>
            </>
          )}

          <span className="text-muted-foreground opacity-70">DATE</span>
          <span className="text-foreground/80 flex items-center gap-2">
            {email.date ? format(new Date(email.date), 'MMM d, yyyy • HH:mm:ss') + ' UTC' : 'Unknown'}
            {email.dateSource && (
              <span className="text-[9px] px-1 bg-muted/20 border border-border/30 rounded text-muted-foreground">
                src: {email.dateSource}
              </span>
            )}
          </span>

          <span className="text-muted-foreground opacity-70">MESSAGE-ID</span>
          <span className="text-foreground/80 break-all">{email.id}</span>
        </div>
      )}
    </div>
  );
}
