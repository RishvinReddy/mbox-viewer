import { Server, ArrowRight } from 'lucide-react';

interface HeaderAnalyzerProps {
  headers: { key: string, value: string }[];
}

export function HeaderAnalyzer({ headers }: HeaderAnalyzerProps) {
  // Parse 'Received' headers to construct hops
  const receivedHeaders = headers
    .filter(h => h.key.toLowerCase() === 'received')
    .map(h => h.value)
    .reverse(); // Standard email routing prepends headers, so reverse to get chronological order

  const rawHeadersString = headers
    .map(h => `${h.key}: ${h.value}`)
    .join('\n');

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
    <div className="flex flex-col gap-6">
      {/* Routing Analysis */}
      {receivedHeaders.length > 0 && (
        <div>
          <div className="text-[10px] text-muted-foreground mb-4 uppercase tracking-widest border-b border-border/30 pb-2">ROUTING_ANALYSIS (HOPS: {receivedHeaders.length})</div>
          <div className="flex flex-col gap-2">
            {receivedHeaders.map((header, idx) => {
              const host = extractHost(header);
              const ip = extractIp(header);
              const time = extractTime(header);
              
              return (
                <div key={idx} className="flex items-start gap-3">
                  <div className="flex flex-col items-center mt-1">
                    <div className="w-6 h-6 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center shrink-0">
                      <Server className="w-3 h-3 text-primary" />
                    </div>
                    {idx !== receivedHeaders.length - 1 && (
                      <div className="w-px h-6 bg-border/50 my-1"></div>
                    )}
                  </div>
                  <div className="bg-[#1a1a1a] border border-border/20 rounded p-3 flex-1 flex flex-col gap-1 overflow-hidden">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[11px] text-foreground/90 truncate mr-2">Hop {idx + 1}: {host}</span>
                      {time && <span className="text-[9px] text-muted-foreground/70 shrink-0">{time}</span>}
                    </div>
                    {ip && <span className="text-[10px] text-primary/80 font-mono">IP: {ip}</span>}
                    <span className="text-[9px] text-muted-foreground line-clamp-1 hover:line-clamp-none break-all mt-1">{header}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Raw Headers */}
      <div>
        <div className="text-[10px] text-muted-foreground mb-4 uppercase tracking-widest border-b border-border/30 pb-2">RAW_HEADERS</div>
        <pre className="whitespace-pre-wrap text-[11px] text-foreground/80 leading-relaxed font-mono bg-background/50 p-4 rounded border border-border/20">{rawHeadersString}</pre>
      </div>
    </div>
  );
}
