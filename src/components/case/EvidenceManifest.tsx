import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { FileText, Printer, ShieldCheck, Download, AlertTriangle } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { format } from 'date-fns';
import { useMailVaultStore } from '@/store';

export function EvidenceManifest() {
  const { activeCaseId } = useMailVaultStore();
  const activeCase = useLiveQuery(() => activeCaseId ? db.cases.get(activeCaseId) : undefined, [activeCaseId]);
  const metadataArray = useLiveQuery(() => db.mailboxes.toArray(), []);
  const emailsCount = useLiveQuery(() => db.emails.count(), []) || 0;
  const attachmentsCount = useLiveQuery(() => db.attachments.count(), []) || 0;
  const findings = useLiveQuery(() => activeCaseId ? db.findings.where('caseId').equals(activeCaseId).toArray() : [], [activeCaseId]) || [];
  const evidenceItems = useLiveQuery(() => activeCaseId ? db.evidence.where('caseId').equals(activeCaseId).toArray() : [], [activeCaseId]) || [];

  const metadata = metadataArray?.[0]; // We only support one active mailbox at a time for now

  if (!metadata || !activeCaseId) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground font-mono">
        Please select an active case to generate an Evidence Manifest.
      </div>
    );
  }

  const manifest = {
    caseId: activeCase?.caseNumber || activeCaseId,
    caseTitle: activeCase?.title,
    investigator: activeCase?.investigator,
    application: 'MBOX Viewer V2 Forensic Platform',
    applicationDeveloper: 'Rishvin Reddy',
    metadata: {
      filename: metadata.filename,
      sizeBytes: metadata.size,
      hashSha256: metadata.hash,
      processedDate: metadata.lastUpdated,
      parserVersion: db.parserVersion,
      analysisVersion: db.analysisVersion,
    },
    statistics: {
      totalEmails: emailsCount,
      totalAttachments: attachmentsCount,
      totalFindings: findings.length,
      totalTaggedEvidence: evidenceItems.length,
    },
    evidenceItems: evidenceItems.map(e => ({
      id: e.id,
      type: e.type,
      itemId: e.itemId,
      taggedAt: e.taggedAt,
      notes: e.notes
    })),
    findings: findings.map(f => ({
      id: f.id,
      title: f.title,
      severity: f.severity,
      indicators: f.indicators,
      description: f.description
    }))
  };

  const handleExportJSON = () => {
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
          <button onClick={handleExportJSON} className="flex items-center gap-2 px-4 py-2 bg-primary/20 text-primary border border-primary/50 rounded shadow-[0_0_15px_rgba(0,229,255,0.15)] hover:bg-primary hover:text-primary-foreground transition-all text-xs font-bold uppercase tracking-wider">
            <Download className="w-4 h-4" />
            Export JSON
          </button>
        </div>
      </div>

      <ScrollArea className="flex-1 custom-scrollbar bg-[#121212] p-6">
        <pre className="text-[11px] text-primary/80 max-w-4xl mx-auto font-mono">
          {JSON.stringify(manifest, null, 2)}
        </pre>
      </ScrollArea>
    </div>
  );
}
