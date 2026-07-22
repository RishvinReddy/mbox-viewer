import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { FileText, Printer, ShieldCheck, Download, AlertTriangle } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { format } from 'date-fns';

export function EvidenceManifest() {
  const metadataArray = useLiveQuery(() => db.mailboxes.toArray(), []);
  const emailsCount = useLiveQuery(() => db.emails.count(), []) || 0;
  const attachmentsCount = useLiveQuery(() => db.attachments.count(), []) || 0;
  const findings = useLiveQuery(() => db.findings.toArray(), []) || [];

  const metadata = metadataArray?.[0]; // We only support one active mailbox at a time for now

  if (!metadata) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground font-mono">
        Loading manifest data...
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleExportJSON = () => {
    const manifest = {
      caseId: `CF-${format(new Date(), 'yyyy-MM-dd')}-001`,
      application: 'MBOX Viewer V2 Forensic Platform',
      applicationDeveloper: 'Rishvin Reddy',
      metadata: {
        filename: metadata.filename,
        sizeBytes: metadata.size,
        hashSha256: metadata.hash,
        processedDate: metadata.lastUpdated,
      },
      statistics: {
        totalEmails: emailsCount,
        totalAttachments: attachmentsCount,
        totalFindings: findings.length,
      },
      findings: findings.map(f => ({
        id: f.id,
        caseId: f.caseId,
        title: f.title,
        severity: f.severity,
        indicators: f.indicators,
        description: f.description
      }))
    };

    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `evidence_manifest_${metadata.filename}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 bg-background font-mono overflow-hidden flex flex-col relative z-0 print-viewer">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>
      
      <div className="p-8 pb-4 border-b border-border/40 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <FileText className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold tracking-widest text-foreground font-sans">EVIDENCE MANIFEST</h1>
            <p className="text-muted-foreground text-xs uppercase tracking-wider mt-1">Chain of Custody & Findings Report</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={handleExportJSON} className="flex items-center gap-2 px-4 py-2 border border-border/40 rounded hover:bg-muted/30 transition-colors text-xs font-bold uppercase tracking-wider">
            <Download className="w-4 h-4" />
            Export JSON
          </button>
          <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-primary/20 text-primary border border-primary/50 rounded shadow-[0_0_15px_rgba(0,229,255,0.15)] hover:bg-primary hover:text-primary-foreground transition-all text-xs font-bold uppercase tracking-wider">
            <Printer className="w-4 h-4" />
            Print Report
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1 custom-scrollbar">
        <div className="p-8 max-w-4xl mx-auto flex flex-col gap-8 print-body">
          
          <div className="flex flex-col items-center justify-center border-b border-border/40 pb-8 pt-4">
            <ShieldCheck className="w-16 h-16 text-primary/40 mb-4" />
            <h2 className="text-3xl font-sans font-black tracking-tighter">DIGITAL FORENSIC REPORT</h2>
            <div className="text-muted-foreground mt-2 uppercase tracking-widest text-xs">
              Generated with MBOX Viewer • Developed by <a href="https://rishvinreddy.vercel.app" target="_blank" className="hover:text-primary transition-colors hover:underline" rel="noreferrer">Rishvin Reddy</a>
            </div>
          </div>

          {/* Case Information */}
          <section className="bg-[#121212] border border-border/40 p-6 rounded-xl shadow-sm">
            <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase mb-4 border-b border-border/30 pb-2">Case Information</h3>
            <div className="grid grid-cols-2 gap-y-4 text-[11px]">
              <div>
                <span className="opacity-50 block mb-1">CASE ID</span>
                <span className="font-bold text-primary">CF-{format(new Date(), 'yyyy-MM-dd')}-001</span>
              </div>
              <div>
                <span className="opacity-50 block mb-1">INVESTIGATOR</span>
                <span className="font-bold text-foreground">Local User</span>
              </div>
              <div>
                <span className="opacity-50 block mb-1">DATE GENERATED</span>
                <span className="font-bold text-foreground">{format(new Date(), 'MMM d, yyyy, h:mm a')}</span>
              </div>
              <div>
                <span className="opacity-50 block mb-1">APPLICATION & DEVELOPER</span>
                <span className="font-bold text-foreground">
                  MBOX Viewer by <a href="https://rishvinreddy.vercel.app" target="_blank" className="hover:text-primary transition-colors hover:underline" rel="noreferrer">Rishvin Reddy</a>
                </span>
              </div>
            </div>
          </section>

          {/* Evidence Source & Integrity */}
          <section className="bg-[#121212] border border-border/40 p-6 rounded-xl shadow-sm">
            <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase mb-4 border-b border-border/30 pb-2">Evidence Source & Integrity</h3>
            <div className="flex flex-col gap-4 text-[11px]">
              <div>
                <span className="opacity-50 block mb-1">SOURCE FILENAME</span>
                <span className="font-bold text-foreground font-mono">{metadata.filename}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="opacity-50 block mb-1">FILE SIZE</span>
                  <span className="font-bold text-foreground">{(metadata.size / 1024 / 1024).toFixed(2)} MB</span>
                </div>
                <div>
                  <span className="opacity-50 block mb-1">PROCESSING DATE</span>
                  <span className="font-bold text-foreground">{format(new Date(metadata.lastUpdated), 'MMM d, yyyy')}</span>
                </div>
              </div>
              <div>
                <span className="opacity-50 block mb-1">MBOX SHA-256 HASH</span>
                <div className="p-2 bg-background/50 border border-border/30 rounded font-mono text-[10px] break-all text-primary/80">
                  {metadata.hash || 'Calculating...'}
                </div>
              </div>
            </div>
          </section>

          {/* Processing Statistics */}
          <section className="bg-[#121212] border border-border/40 p-6 rounded-xl shadow-sm">
            <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase mb-4 border-b border-border/30 pb-2">Mailbox Statistics</h3>
            <div className="grid grid-cols-3 gap-4 text-[11px]">
              <div className="bg-[#1a1a1a] border border-border/20 p-4 rounded text-center">
                <span className="opacity-50 block mb-1">TOTAL EMAILS</span>
                <span className="font-bold text-xl text-primary">{emailsCount.toLocaleString()}</span>
              </div>
              <div className="bg-[#1a1a1a] border border-border/20 p-4 rounded text-center">
                <span className="opacity-50 block mb-1">ATTACHMENTS</span>
                <span className="font-bold text-xl text-primary">{attachmentsCount.toLocaleString()}</span>
              </div>
              <div className="bg-[#1a1a1a] border border-border/20 p-4 rounded text-center">
                <span className="opacity-50 block mb-1">FINDINGS LOGGED</span>
                <span className="font-bold text-xl text-red-400">{findings.length}</span>
              </div>
            </div>
          </section>

          {/* Findings Summary */}
          <section className="bg-[#121212] border border-border/40 p-6 rounded-xl shadow-sm">
            <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase mb-4 border-b border-border/30 pb-2 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-red-500" />
              Recorded Findings
            </h3>
            
            {findings.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground text-[11px] bg-[#1a1a1a] rounded border border-border/20">
                No forensic findings recorded in this dataset.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {findings.map((f, i) => (
                  <div key={f.id} className="border border-border/20 p-4 rounded bg-[#1a1a1a]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-red-400 text-sm">F-{(i + 1).toString().padStart(3, '0')}: {f.title}</span>
                      <span className="text-[9px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded uppercase tracking-widest border border-red-500/20">
                        {f.severity}
                      </span>
                    </div>
                    <div className="grid grid-cols-[100px_1fr] gap-2 text-[11px] mb-2">
                      <span className="opacity-50">Related Case:</span>
                      <span className="font-mono text-primary/80 truncate">{f.caseId}</span>
                    </div>
                    {f.indicators.length > 0 && (
                      <div className="grid grid-cols-[100px_1fr] gap-2 text-[11px] mb-2">
                        <span className="opacity-50 mt-0.5">Indicators:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {f.indicators.map((ind, idx) => (
                            <span key={idx} className="bg-background/80 border border-border/50 px-1.5 py-0.5 rounded text-muted-foreground font-mono">
                              {ind}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {f.description && (
                      <div className="mt-3 pt-3 border-t border-border/20 text-[11px] text-muted-foreground/80 leading-relaxed">
                        <span className="opacity-50 block mb-1">Investigator Notes:</span>
                        {f.description}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>
      </ScrollArea>
    </div>
  );
}
