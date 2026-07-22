import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Link, ExternalLink, ShieldAlert, Globe } from 'lucide-react';
import { useMailVaultStore } from '@/store';

interface ExtractedLink {
  url: string;
  domain: string;
  count: number;
  emails: Set<string>;
  isSuspicious: boolean;
  suspicionReason?: string;
}

const URL_REGEX = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/gi;
const SUSPICIOUS_TLDS = ['.xyz', '.top', '.pw', '.tk', '.ml', '.ga', '.cf', '.gq', '.zip'];
const SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly'];

export function LinkAnalysis() {
  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];
  const { setSelectedEmailId, setViewMode } = useMailVaultStore();
  const [filter, setFilter] = useState<'ALL' | 'SUSPICIOUS' | 'SHORTENERS'>('ALL');

  const { links, stats } = useMemo(() => {
    const linkMap = new Map<string, ExtractedLink>();
    let suspiciousCount = 0;
    let shortenerCount = 0;

    emails.forEach(email => {
      // Extract from both text and HTML
      const content = (email.text || '') + ' ' + (email.html || '');
      const matches = content.match(URL_REGEX) || [];
      
      const uniqueMatches = new Set(matches); // Deduplicate within the same email

      uniqueMatches.forEach(url => {
        try {
          const parsed = new URL(url);
          const domain = parsed.hostname.toLowerCase();
          
          let isSuspicious = false;
          let suspicionReason = undefined;

          // Check for IP address domain
          if (/^(\d{1,3}\.){3}\d{1,3}$/.test(domain)) {
            isSuspicious = true;
            suspicionReason = 'IP Address instead of Domain';
          }
          // Check for suspicious TLDs
          else if (SUSPICIOUS_TLDS.some(tld => domain.endsWith(tld))) {
            isSuspicious = true;
            suspicionReason = 'Suspicious TLD';
          }
          
          const isShortener = SHORTENERS.some(s => domain === s || domain.endsWith('.' + s));
          if (isShortener) {
            isSuspicious = true;
            suspicionReason = 'URL Shortener (obfuscation risk)';
          }

          const existing = linkMap.get(url) || {
            url,
            domain,
            count: 0,
            emails: new Set<string>(),
            isSuspicious,
            suspicionReason
          };

          existing.count++;
          existing.emails.add(email.id);
          linkMap.set(url, existing);
        } catch (e) {
          // Invalid URL, ignore
        }
      });
    });

    const sortedLinks = Array.from(linkMap.values()).sort((a, b) => b.count - a.count);
    
    sortedLinks.forEach(l => {
      if (l.isSuspicious) suspiciousCount++;
      if (SHORTENERS.some(s => l.domain === s || l.domain.endsWith('.' + s))) shortenerCount++;
    });

    return { 
      links: sortedLinks, 
      stats: { total: sortedLinks.length, suspicious: suspiciousCount, shorteners: shortenerCount } 
    };
  }, [emails]);

  const filteredLinks = useMemo(() => {
    switch (filter) {
      case 'SUSPICIOUS': return links.filter(l => l.isSuspicious);
      case 'SHORTENERS': return links.filter(l => SHORTENERS.some(s => l.domain === s || l.domain.endsWith('.' + s)));
      default: return links;
    }
  }, [links, filter]);

  const handleOpenEmail = (emailId: string) => {
    setSelectedEmailId(emailId);
    setViewMode('inbox');
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 font-mono">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground">LINK_ANALYSIS</h1>
          <p className="text-xs text-muted-foreground uppercase mt-1 tracking-wider">
            {stats.total} Unique URLs • {stats.suspicious} Suspicious/Flags
          </p>
        </div>
        
        <div className="flex gap-2">
          {['ALL', 'SUSPICIOUS', 'SHORTENERS'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-3 py-1 text-xs tracking-widest uppercase border rounded transition-colors flex items-center gap-2 ${
                filter === f 
                  ? 'bg-primary/20 text-primary border-primary/50' 
                  : 'bg-transparent border-border/40 text-muted-foreground hover:bg-muted/20'
              }`}
            >
              {f === 'SUSPICIOUS' && stats.suspicious > 0 && <ShieldAlert className="w-3.5 h-3.5 text-orange-400" />}
              {f === 'SHORTENERS' && <Link className="w-3.5 h-3.5" />}
              {f === 'ALL' && <Globe className="w-3.5 h-3.5" />}
              {f}
              <span className="opacity-50 ml-1">
                ({f === 'ALL' ? stats.total : f === 'SUSPICIOUS' ? stats.suspicious : stats.shorteners})
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-card border border-border/50 rounded-lg overflow-hidden shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border/40 tracking-wider">
            <tr>
              <th className="px-6 py-3 w-12"></th>
              <th className="px-6 py-3">Target URL</th>
              <th className="px-6 py-3 w-32 text-right">Occurrences</th>
              <th className="px-6 py-3 w-48 text-right">Related Records</th>
            </tr>
          </thead>
          <tbody>
            {filteredLinks.slice(0, 100).map((link, idx) => (
              <tr key={idx} className="border-b border-border/10 hover:bg-muted/5 transition-colors group">
                <td className="px-6 py-4 text-center">
                  {link.isSuspicious ? (
                    <span title={link.suspicionReason}>
                      <ShieldAlert className="w-4 h-4 text-orange-400" />
                    </span>
                  ) : (
                    <Link className="w-4 h-4 text-muted-foreground opacity-50" />
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <a 
                      href={link.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className={`font-mono truncate max-w-[500px] hover:underline ${link.isSuspicious ? 'text-orange-400 font-bold' : 'text-primary'}`}
                      title={link.url}
                    >
                      {link.url}
                    </a>
                    {link.isSuspicious && (
                      <span className="text-[10px] text-orange-500/70 font-bold uppercase tracking-wider">
                        FLAG: {link.suspicionReason}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-right font-bold text-foreground">
                  {link.count}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end flex-wrap gap-1 max-w-[200px]">
                    {Array.from(link.emails).slice(0, 3).map(emailId => {
                      const e = emails.find(e => e.id === emailId);
                      return (
                        <button
                          key={emailId}
                          onClick={() => handleOpenEmail(emailId)}
                          className="inline-flex items-center gap-1 text-[10px] text-muted-foreground hover:text-primary transition-colors bg-muted/20 hover:bg-primary/10 px-1.5 py-0.5 rounded border border-border/40 hover:border-primary/30"
                          title={e?.subject || 'View Record'}
                        >
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      );
                    })}
                    {link.emails.size > 3 && (
                      <span className="text-[10px] text-muted-foreground px-1 py-0.5">
                        +{link.emails.size - 3}
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            
            {filteredLinks.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground opacity-50 italic">
                  No URLs detected matching the current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        
        {filteredLinks.length > 100 && (
          <div className="px-6 py-3 text-xs text-center text-muted-foreground bg-muted/10 border-t border-border/20">
            Showing top 100 of {filteredLinks.length} URLs (sorted by frequency).
          </div>
        )}
      </div>
    </div>
  );
}
