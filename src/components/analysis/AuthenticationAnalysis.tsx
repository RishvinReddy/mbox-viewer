import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { ShieldCheck, ShieldAlert, ShieldQuestion } from 'lucide-react';
import type { Email } from '@/types';

interface AuthStats {
  pass: number;
  fail: number;
  unknown: number;
  failures: Email[];
}

export function AuthenticationAnalysis() {
  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];

  const stats = emails.reduce((acc, email) => {
    const auth = email.authentication;
    if (!auth) return acc;

    // SPF
    if (auth.spf === 'pass') acc.spf.pass++;
    else if (auth.spf === 'fail' || auth.spf === 'softfail') {
      acc.spf.fail++;
      acc.spf.failures.push(email);
    } else acc.spf.unknown++;

    // DKIM
    if (auth.dkim === 'pass') acc.dkim.pass++;
    else if (auth.dkim === 'fail') {
      acc.dkim.fail++;
      acc.dkim.failures.push(email);
    } else acc.dkim.unknown++;

    // DMARC
    if (auth.dmarc === 'pass') acc.dmarc.pass++;
    else if (auth.dmarc === 'fail') {
      acc.dmarc.fail++;
      acc.dmarc.failures.push(email);
    } else acc.dmarc.unknown++;

    return acc;
  }, {
    spf: { pass: 0, fail: 0, unknown: 0, failures: [] as Email[] },
    dkim: { pass: 0, fail: 0, unknown: 0, failures: [] as Email[] },
    dmarc: { pass: 0, fail: 0, unknown: 0, failures: [] as Email[] }
  });

  const total = emails.length;

  const renderProgressBar = (stat: AuthStats) => {
    const passPct = total ? (stat.pass / total) * 100 : 0;
    const failPct = total ? (stat.fail / total) * 100 : 0;
    
    return (
      <div className="mt-4">
        <div className="flex justify-between text-xs mb-1 uppercase tracking-widest text-muted-foreground font-bold">
          <span className="text-emerald-500">Pass {stat.pass}</span>
          <span className="text-destructive">Fail {stat.fail}</span>
        </div>
        <div className="h-2 w-full bg-muted/20 rounded-full overflow-hidden flex">
          <div style={{ width: `${passPct}%` }} className="bg-emerald-500/80 h-full"></div>
          <div style={{ width: `${failPct}%` }} className="bg-destructive/80 h-full"></div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 font-mono">
      <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground mb-6">AUTHENTICATION_ANALYSIS</h1>

      <div className="grid grid-cols-3 gap-6">
        {/* SPF */}
        <div className="bg-card border border-border/50 rounded-lg p-5 flex flex-col">
          <div className="flex items-center gap-2 mb-2 text-primary">
            <ShieldCheck className="w-5 h-5" />
            <h2 className="text-sm font-bold tracking-widest uppercase">SPF</h2>
          </div>
          <p className="text-[10px] text-muted-foreground opacity-80 leading-relaxed mb-auto">
            Sender Policy Framework ensures that the sender IP is authorized by the domain owner.
          </p>
          {renderProgressBar(stats.spf)}
        </div>

        {/* DKIM */}
        <div className="bg-card border border-border/50 rounded-lg p-5 flex flex-col">
          <div className="flex items-center gap-2 mb-2 text-primary">
            <ShieldCheck className="w-5 h-5" />
            <h2 className="text-sm font-bold tracking-widest uppercase">DKIM</h2>
          </div>
          <p className="text-[10px] text-muted-foreground opacity-80 leading-relaxed mb-auto">
            DomainKeys Identified Mail validates that the message content was not tampered with.
          </p>
          {renderProgressBar(stats.dkim)}
        </div>

        {/* DMARC */}
        <div className="bg-card border border-border/50 rounded-lg p-5 flex flex-col">
          <div className="flex items-center gap-2 mb-2 text-primary">
            <ShieldCheck className="w-5 h-5" />
            <h2 className="text-sm font-bold tracking-widest uppercase">DMARC</h2>
          </div>
          <p className="text-[10px] text-muted-foreground opacity-80 leading-relaxed mb-auto">
            Enforces SPF and DKIM alignment, ensuring the visible From domain is protected.
          </p>
          {renderProgressBar(stats.dmarc)}
        </div>
      </div>

      {/* Failure Timeline / List */}
      <div className="mt-8 space-y-4">
        <h2 className="text-sm font-bold tracking-widest uppercase text-destructive border-b border-destructive/20 pb-2">
          AUTHENTICATION FAILURES ({stats.spf.fail + stats.dkim.fail + stats.dmarc.fail})
        </h2>
        
        {stats.spf.fail === 0 && stats.dkim.fail === 0 && stats.dmarc.fail === 0 ? (
          <div className="text-sm text-muted-foreground p-8 text-center bg-card/30 border border-border/30 rounded-lg">
            No authentication failures detected in the dataset.
          </div>
        ) : (
          <div className="space-y-2">
            {[...new Set([...stats.spf.failures, ...stats.dkim.failures, ...stats.dmarc.failures])].map(email => (
              <div key={email.id} className="bg-card/50 border border-border/40 rounded p-3 text-xs flex justify-between items-center hover:bg-card transition-colors">
                <div>
                  <div className="font-bold mb-1 truncate max-w-lg">{email.subject || '(No Subject)'}</div>
                  <div className="text-muted-foreground opacity-80">From: {email.from?.address}</div>
                </div>
                <div className="flex gap-2">
                  {email.authentication?.spf === 'fail' && <span className="bg-destructive/20 text-destructive px-2 py-0.5 rounded text-[10px] font-bold">SPF FAIL</span>}
                  {email.authentication?.dkim === 'fail' && <span className="bg-destructive/20 text-destructive px-2 py-0.5 rounded text-[10px] font-bold">DKIM FAIL</span>}
                  {email.authentication?.dmarc === 'fail' && <span className="bg-destructive/20 text-destructive px-2 py-0.5 rounded text-[10px] font-bold">DMARC FAIL</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
