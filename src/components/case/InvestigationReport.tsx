import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { FileText, Printer, ShieldCheck, AlertTriangle } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { format } from 'date-fns';
import { useMailVaultStore } from '@/store';

export function InvestigationReport() {
  const { activeCaseId } = useMailVaultStore();
  
  const activeCase = useLiveQuery(() => activeCaseId ? db.cases.get(activeCaseId) : undefined, [activeCaseId]);
  const metadataArray = useLiveQuery(() => db.mailboxes.toArray(), []);
  const emailsCount = useLiveQuery(() => db.emails.count(), []) || 0;
  const attachmentsCount = useLiveQuery(() => db.attachments.count(), []) || 0;
  
  const findings = useLiveQuery(
    () => activeCaseId ? db.findings.where('caseId').equals(activeCaseId).toArray() : [],
    [activeCaseId]
  ) || [];

  const reviewedDetections = useLiveQuery(
    () => activeCaseId ? db.detections.where('caseId').equals(activeCaseId).filter(d => d.status === 'reviewed').toArray() : [],
    [activeCaseId]
  ) || [];

  const metadata = metadataArray?.[0]; // Default to first mailbox for now

  if (!activeCase || !metadata) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground font-mono">
        Loading report data or no active case...
      </div>
    );
  }

  const handlePrint = () => {
    // Generate snapshot record
    db.reportSnapshots.put({
      id: crypto.randomUUID(),
      caseId: activeCase.id,
      generatedAt: new Date(),
      reportType: 'investigation',
      applicationVersion: '2.1.0',
      parserVersion: db.parserVersion,
      analysisVersion: db.analysisVersion,
      ruleVersions: { 'AUTH-001': 1, 'IDENT-001': 1, 'FILE-001': 1 }, // Mocked for brevity
      sourceMboxHash: metadata.hash,
      investigator: activeCase.investigator
    });
    window.print();
  };

  return (
    <div className="flex-1 bg-background font-mono overflow-hidden flex flex-col relative z-0 print-viewer">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>
      
      <div className="p-8 pb-4 border-b border-border/40 shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <FileText className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold tracking-widest text-foreground font-sans">INVESTIGATION REPORT</h1>
            <p className="text-muted-foreground text-xs uppercase tracking-wider mt-1">Human-Readable Forensics Deliverable</p>
          </div>
        </div>
        <div className="flex gap-3">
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
          <section className="bg-card border border-border/40 p-6 rounded-xl shadow-sm">
            <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase mb-4 border-b border-border/30 pb-2">Case Information</h3>
            <div className="grid grid-cols-2 gap-y-4 text-[11px]">
              <div>
                <span className="opacity-50 block mb-1">CASE NUMBER</span>
                <span className="font-bold text-primary">{activeCase.caseNumber}</span>
              </div>
              <div>
                <span className="opacity-50 block mb-1">CASE TITLE</span>
                <span className="font-bold text-foreground">{activeCase.title}</span>
              </div>
              <div>
                <span className="opacity-50 block mb-1">INVESTIGATOR</span>
                <span className="font-bold text-foreground">{activeCase.investigator}</span>
              </div>
              <div>
                <span className="opacity-50 block mb-1">DATE GENERATED</span>
                <span className="font-bold text-foreground">{format(new Date(), 'MMM d, yyyy, h:mm a')}</span>
              </div>
            </div>
            {activeCase.description && (
              <div className="mt-4 pt-4 border-t border-border/20 text-[11px]">
                <span className="opacity-50 block mb-1">EXECUTIVE SUMMARY</span>
                <span className="text-foreground leading-relaxed">{activeCase.description}</span>
              </div>
            )}
          </section>

          {/* Reproducibility Provenance */}
          <section className="bg-card border border-border/40 p-6 rounded-xl shadow-sm">
            <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase mb-4 border-b border-border/30 pb-2">Reproducibility Provenance</h3>
            <div className="grid grid-cols-2 gap-y-4 text-[11px]">
              <div>
                <span className="opacity-50 block mb-1">MBOX SHA-256 HASH</span>
                <div className="font-mono text-primary/80 break-all">{metadata.hash || 'Calculating...'}</div>
              </div>
              <div>
                <span className="opacity-50 block mb-1">ENGINE VERSIONS</span>
                <div className="flex gap-4">
                  <span>Parser: v{db.parserVersion}</span>
                  <span>Analysis: v{db.analysisVersion}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Findings Summary */}
          <section className="bg-card border border-border/40 p-6 rounded-xl shadow-sm">
            <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase mb-4 border-b border-border/30 pb-2 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
              Confirmed Findings
            </h3>
            
            {findings.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground text-[11px] bg-muted/20 rounded border border-border/20">
                No forensic findings recorded in this case.
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {findings.map((f, i) => (
                  <div key={f.id} className="border border-border/20 p-4 rounded bg-muted/5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-destructive text-sm">F-{(i + 1).toString().padStart(3, '0')}: {f.title}</span>
                      <span className="text-[9px] bg-destructive/10 text-destructive px-2 py-0.5 rounded uppercase tracking-widest border border-destructive/20">
                        {f.severity}
                      </span>
                    </div>
                    {f.description && (
                      <div className="mt-2 text-[11px] text-muted-foreground/80 leading-relaxed">
                        {f.description}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
          
          {/* Reviewed Detections Summary */}
          {reviewedDetections.length > 0 && (
            <section className="bg-card border border-border/40 p-6 rounded-xl shadow-sm">
              <h3 className="text-xs font-bold text-muted-foreground tracking-widest uppercase mb-4 border-b border-border/30 pb-2 flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
                Reviewed (Non-Finding) Detections
              </h3>
              
              <div className="flex flex-col gap-3 text-[11px]">
                {reviewedDetections.map((d, i) => (
                  <div key={d.id} className="flex justify-between border-b border-border/10 pb-2 last:border-0 last:pb-0">
                    <div>
                      <span className="font-bold text-foreground mr-2">{d.ruleId}</span>
                      <span className="text-muted-foreground">{d.title}</span>
                    </div>
                    <span className="text-muted-foreground/50">v{d.ruleVersion}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

        </div>
      </ScrollArea>
    </div>
  );
}
