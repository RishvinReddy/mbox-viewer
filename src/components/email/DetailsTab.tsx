import { ShieldAlert, ShieldCheck, Mail, Server, Info, GitMerge } from 'lucide-react';
import type { Email } from '@/types';
import { format } from 'date-fns';

interface DetailsTabProps {
  email: Email;
}

export function DetailsTab({ email }: DetailsTabProps) {
  const getHeaderValue = (key: string) => {
    const h = email.headers?.find(h => h.key === key.toLowerCase());
    return h ? h.value : null;
  };
  
  const getHeaderValues = (key: string) => {
    return email.headers?.filter(h => h.key === key.toLowerCase()).map(h => h.value) || [];
  };

  const receivedHeaders = getHeaderValues('received').reverse();
  const threadId = getHeaderValue('x-gm-thrid');
  const labels = getHeaderValue('x-gmail-labels');
  
  const extractHost = (str: string) => {
    const match = str.match(/from\s+([^\s]+)/i) || str.match(/by\s+([^\s]+)/i);
    return match ? match[1] : 'Unknown Server';
  };

  const extractIp = (str: string) => {
    const match = str.match(/\[(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\]/);
    return match ? match[1] : null;
  };

  const extractTime = (str: string) => {
    const match = str.match(/;\s*(.+)$/);
    return match ? match[1] : null;
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-300">
      
      {/* MESSAGE OVERVIEW */}
      <section>
        <div className="flex items-center gap-2 mb-4 text-xs font-bold tracking-widest text-muted-foreground uppercase border-b border-border/40 pb-2">
          <Info className="w-4 h-4" /> MESSAGE OVERVIEW
        </div>
        <div className="grid grid-cols-[120px_1fr] gap-y-3 text-sm">
          <span className="text-muted-foreground">From</span>
          <span className="text-foreground/90 font-medium">{email.from ? `${email.from.name ? `"${email.from.name}" ` : ''}<${email.from.address}>` : 'Unknown'}</span>
          
          <span className="text-muted-foreground">To</span>
          <span className="text-foreground/90 font-medium">{email.to && email.to.length > 0 ? email.to.map(t => t.address).join(', ') : 'Unknown'}</span>
          
          <span className="text-muted-foreground">Date</span>
          <span className="text-foreground/90">{email.date ? format(new Date(email.date), 'MMM d, yyyy • HH:mm:ss') + ' UTC' : 'Unknown'}</span>
          
          <span className="text-muted-foreground">Message-ID</span>
          <span className="text-foreground/90 font-mono break-all text-xs">{email.id}</span>
        </div>
      </section>

      {/* AUTHENTICATION */}
      <section>
        <div className="flex items-center gap-2 mb-4 text-xs font-bold tracking-widest text-muted-foreground uppercase border-b border-border/40 pb-2">
          <ShieldCheck className="w-4 h-4" /> AUTHENTICATION
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'SPF', value: email.authentication?.spf },
            { label: 'DKIM', value: email.authentication?.dkim },
            { label: 'DMARC', value: email.authentication?.dmarc },
            { label: 'ARC', value: getHeaderValue('arc-seal') ? 'PRESENT' : null }
          ].map((auth, idx) => (
            <div key={idx} className="bg-muted/10 border border-border/40 rounded p-3 flex flex-col gap-1">
              <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">{auth.label}</span>
              {auth.value === 'PASS' || auth.value === 'PRESENT' ? (
                <div className="flex items-center gap-1.5 text-green-500 font-bold text-sm">
                  <ShieldCheck className="w-4 h-4" /> PASS
                </div>
              ) : auth.value === 'FAIL' ? (
                <div className="flex items-center gap-1.5 text-destructive font-bold text-sm">
                  <ShieldAlert className="w-4 h-4" /> FAIL
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-muted-foreground font-medium text-sm">
                  <span className="w-4 h-4 border-2 border-muted-foreground rounded-full border-dashed" /> NONE
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* DELIVERY PATH */}
      {receivedHeaders.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4 text-xs font-bold tracking-widest text-muted-foreground uppercase border-b border-border/40 pb-2">
            <GitMerge className="w-4 h-4" /> DELIVERY PATH (OBSERVED HOPS)
          </div>
          <div className="flex flex-col">
            
            {/* Sender Node */}
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center mt-1">
                <div className="w-8 h-8 rounded-full bg-muted border border-border/50 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="w-px h-8 bg-border/50 my-1"></div>
              </div>
              <div className="pt-2 font-bold text-sm text-foreground/80">Sender ({email.from?.address?.split('@')[1] || 'Unknown'})</div>
            </div>

            {receivedHeaders.map((header, idx) => {
              const host = extractHost(header);
              const ip = extractIp(header);
              const time = extractTime(header);
              
              return (
                <div key={idx} className="flex items-start gap-4 group">
                  <div className="flex flex-col items-center mt-1">
                    <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0 z-10 transition-colors group-hover:bg-primary/20">
                      <Server className="w-4 h-4 text-primary" />
                    </div>
                    {idx !== receivedHeaders.length - 1 && (
                      <div className="w-px h-16 bg-border/50 my-1 relative">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-border/50"></div>
                      </div>
                    )}
                  </div>
                  
                  <div className="bg-card border border-border/40 rounded p-3 flex-1 flex flex-col gap-1 mb-2 group-hover:border-primary/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-foreground/90 truncate mr-2">HOP {idx + 1}: {host}</span>
                      {time && <span className="text-[10px] text-muted-foreground/70 shrink-0 font-mono">{time}</span>}
                    </div>
                    {ip && <span className="text-[11px] text-primary/80 font-mono">IP: {ip}</span>}
                    <details className="mt-1 text-[10px] text-muted-foreground cursor-pointer">
                      <summary className="hover:text-primary transition-colors outline-none">View Raw Header</summary>
                      <div className="mt-2 p-2 bg-muted/20 border border-border/20 rounded font-mono break-all whitespace-pre-wrap">
                        {header}
                      </div>
                    </details>
                  </div>
                </div>
              );
            })}

            {/* Recipient Node */}
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center mt-1">
                <div className="w-px h-8 bg-border/50 mb-1"></div>
                <div className="w-8 h-8 rounded-full bg-muted border border-border/50 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
              <div className="pt-10 font-bold text-sm text-foreground/80">Recipient ({email.to && email.to[0]?.address?.split('@')[1] || 'Unknown'})</div>
            </div>

          </div>
        </section>
      )}

      {/* GMAIL METADATA */}
      {(threadId || labels) && (
        <section>
          <div className="flex items-center gap-2 mb-4 text-xs font-bold tracking-widest text-muted-foreground uppercase border-b border-border/40 pb-2">
            <Mail className="w-4 h-4" /> GMAIL METADATA
          </div>
          <div className="grid grid-cols-[120px_1fr] gap-y-3 text-sm">
            {threadId && (
              <>
                <span className="text-muted-foreground">Thread ID</span>
                <span className="text-foreground/90 font-mono text-xs">{threadId}</span>
              </>
            )}
            {labels && (
              <>
                <span className="text-muted-foreground">Labels</span>
                <div className="flex flex-wrap gap-2">
                  {labels.split(',').map((label, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-blue-500/10 text-blue-500 border border-blue-500/20 rounded text-xs font-medium">
                      {label.trim()}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}
      
    </div>
  );
}
