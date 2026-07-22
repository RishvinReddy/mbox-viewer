import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useMailVaultStore } from '@/store';
import { Briefcase, Plus, AlertCircle, Clock, Tag, Fingerprint, Activity, CheckCircle, RefreshCcw, XCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { AnomalyEngine } from '@/lib/analysis/anomalyEngine';

export function CaseDashboard() {
  const { activeCaseId, setActiveCaseId } = useMailVaultStore();
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [investigator, setInvestigator] = useState('');
  const [description, setDescription] = useState('');

  const activeCase = useLiveQuery(
    () => activeCaseId ? db.cases.get(activeCaseId) : undefined,
    [activeCaseId]
  );

  const cases = useLiveQuery(() => db.cases.toArray(), []) || [];
  const evidenceCount = useLiveQuery(() => activeCaseId ? db.evidence.where('caseId').equals(activeCaseId).count() : 0, [activeCaseId]) || 0;
  const findingsCount = useLiveQuery(() => activeCaseId ? db.findings.where('caseId').equals(activeCaseId).count() : 0, [activeCaseId]) || 0;
  const detectionsCount = useLiveQuery(() => activeCaseId ? db.detections.where('caseId').equals(activeCaseId).count() : 0, [activeCaseId]) || 0;
  const iocsCount = useLiveQuery(() => db.iocs.count(), []) || 0;
  const jobs = useLiveQuery(() => activeCaseId ? db.analysisJobs.where('caseId').equals(activeCaseId).toArray() : [], [activeCaseId]) || [];

  const handleCreateCase = async () => {
    if (!title || !investigator) return;
    const newId = crypto.randomUUID();
    const caseNumber = `MBOX-${new Date().getFullYear()}-${String(cases.length + 1).padStart(3, '0')}`;
    
    await db.cases.put({
      id: newId,
      caseNumber,
      title,
      description: description || null,
      investigator,
      status: 'open',
      priority: 'medium',
      createdAt: new Date(),
      updatedAt: new Date(),
      tags: []
    });
    
    // Also associate current mailbox if available
    const mailbox = await db.mailboxes.toCollection().first();
    let totalEmails = 0;
    if (mailbox) {
      totalEmails = mailbox.totalEmails || 0;
      await db.caseMailboxes.put({
        id: crypto.randomUUID(),
        caseId: newId,
        mailboxId: mailbox.id,
        addedAt: new Date()
      });
    }

    // Trigger Baseline Analysis
    const jobId = crypto.randomUUID();
    await db.analysisJobs.put({
      id: jobId,
      caseId: newId,
      type: 'baseline',
      status: 'running',
      startedAt: new Date(),
      completedAt: null,
      processed: 0,
      total: totalEmails,
      analysisVersion: 2,
      error: null
    });

    try {
      await AnomalyEngine.runBaseline(newId);
      await db.analysisJobs.update(jobId, { status: 'completed', completedAt: new Date(), processed: totalEmails });
    } catch (e: any) {
      await db.analysisJobs.update(jobId, { status: 'failed', error: e.message, completedAt: new Date() });
    }

    setActiveCaseId(newId);
    setIsCreating(false);
  };

  if (isCreating || (!activeCaseId && cases.length === 0)) {
    return (
      <div className="flex-1 overflow-auto bg-background p-8 flex items-center justify-center">
        <div className="max-w-md w-full border border-border/50 bg-sidebar/50 p-6 rounded-sm shadow-xl">
          <div className="flex items-center gap-3 mb-6 border-b border-border/50 pb-4">
            <Briefcase className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold tracking-widest uppercase">Start Investigation</h2>
          </div>
          
          <div className="space-y-4 font-mono text-sm">
            <div>
              <label className="block text-muted-foreground text-xs uppercase mb-1">Case Title</label>
              <input 
                type="text" 
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-background border border-border/50 px-3 py-2 rounded-sm focus:outline-none focus:border-primary/50"
                placeholder="e.g. Phishing Incident Review"
              />
            </div>
            <div>
              <label className="block text-muted-foreground text-xs uppercase mb-1">Lead Investigator</label>
              <input 
                type="text" 
                value={investigator}
                onChange={e => setInvestigator(e.target.value)}
                className="w-full bg-background border border-border/50 px-3 py-2 rounded-sm focus:outline-none focus:border-primary/50"
                placeholder="e.g. John Doe"
              />
            </div>
            <div>
              <label className="block text-muted-foreground text-xs uppercase mb-1">Description (Optional)</label>
              <textarea 
                value={description}
                onChange={e => setDescription(e.target.value)}
                className="w-full bg-background border border-border/50 px-3 py-2 rounded-sm focus:outline-none focus:border-primary/50 h-24 resize-none"
                placeholder="Brief context..."
              />
            </div>
            
            <div className="pt-4 flex justify-end gap-3">
              {cases.length > 0 && (
                <Button variant="outline" onClick={() => setIsCreating(false)}>
                  Cancel
                </Button>
              )}
              <Button onClick={handleCreateCase} disabled={!title || !investigator} className="font-bold">
                Create Case
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!activeCaseId) {
    return (
      <div className="flex-1 overflow-auto bg-background p-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-8 border-b border-border/50 pb-4">
            <h1 className="text-xl font-bold tracking-widest uppercase flex items-center gap-3">
              <Briefcase className="text-primary w-5 h-5" />
              Active Cases
            </h1>
            <Button onClick={() => setIsCreating(true)} size="sm" className="gap-2">
              <Plus className="w-4 h-4" /> New Case
            </Button>
          </div>
          
          <div className="grid gap-4">
            {cases.map(c => (
              <div 
                key={c.id} 
                className="border border-border/50 p-4 rounded-sm hover:border-primary/50 cursor-pointer transition-colors bg-sidebar/30"
                onClick={() => setActiveCaseId(c.id)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="font-bold text-primary tracking-wider">{c.caseNumber}</div>
                  <div className="text-xs text-muted-foreground px-2 py-0.5 rounded-full border border-border/50 uppercase">
                    {c.status}
                  </div>
                </div>
                <h3 className="text-lg mb-1">{c.title}</h3>
                <div className="text-xs text-muted-foreground flex gap-4 mt-4 uppercase">
                  <span>Investigator: {c.investigator}</span>
                  <span>Created: {c.createdAt.toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto bg-background p-8 font-mono">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-start mb-8">
          <div>
            <div className="text-primary font-bold tracking-widest mb-1 flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              {activeCase?.caseNumber}
            </div>
            <h1 className="text-2xl font-bold">{activeCase?.title}</h1>
            {activeCase?.description && (
              <p className="text-muted-foreground mt-2 max-w-2xl text-sm">
                {activeCase.description}
              </p>
            )}
          </div>
          <Button variant="outline" size="sm" onClick={() => setActiveCaseId(null)}>
            Switch Case
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="border border-border/50 bg-sidebar/30 p-4 rounded-sm flex flex-col items-center justify-center gap-2">
            <Tag className="w-6 h-6 text-primary opacity-80" />
            <div className="text-3xl font-bold text-primary">{evidenceCount}</div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Evidence Items</div>
          </div>
          <div className="border border-border/50 bg-sidebar/30 p-4 rounded-sm flex flex-col items-center justify-center gap-2">
            <AlertCircle className="w-6 h-6 text-destructive opacity-80" />
            <div className="text-3xl font-bold text-destructive">{findingsCount}</div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Findings</div>
          </div>
          <div className="border border-border/50 bg-sidebar/30 p-4 rounded-sm flex flex-col items-center justify-center gap-2">
            <Activity className="w-6 h-6 text-blue-500 opacity-80" />
            <div className="text-3xl font-bold text-blue-500">{detectionsCount}</div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Detections</div>
          </div>
          <div className="border border-border/50 bg-sidebar/30 p-4 rounded-sm flex flex-col items-center justify-center gap-2">
            <Fingerprint className="w-6 h-6 text-amber-500 opacity-80" />
            <div className="text-3xl font-bold text-amber-500">{iocsCount}</div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground">Indicators</div>
          </div>
        </div>

        <div className="border border-border/50 rounded-sm">
          <div className="px-4 py-2 border-b border-border/50 bg-sidebar/50 font-bold text-xs tracking-widest uppercase">
            Case Metadata
          </div>
          <div className="p-4 grid grid-cols-2 gap-4 text-sm font-mono">
            <div>
              <span className="text-muted-foreground uppercase text-xs block mb-1">Status</span>
              <span className="capitalize">{activeCase?.status}</span>
            </div>
            <div>
              <span className="text-muted-foreground uppercase text-xs block mb-1">Priority</span>
              <span className="capitalize">{activeCase?.priority}</span>
            </div>
            <div>
              <span className="text-muted-foreground uppercase text-xs block mb-1">Investigator</span>
              {activeCase?.investigator}
            </div>
            <div>
              <span className="text-muted-foreground uppercase text-xs block mb-1">Created At</span>
              {activeCase?.createdAt?.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="border border-border/50 rounded-sm mt-8">
          <div className="px-4 py-2 border-b border-border/50 bg-sidebar/50 font-bold text-xs tracking-widest uppercase flex justify-between items-center">
            <span>Analysis Status</span>
            <Button 
              size="sm" 
              variant="outline" 
              className="h-6 text-[10px]" 
              onClick={async () => {
                const mailbox = await db.mailboxes.toCollection().first();
                if (!mailbox) return;
                
                const jobId = crypto.randomUUID();
                await db.analysisJobs.put({
                  id: jobId,
                  caseId: activeCaseId,
                  type: 'full',
                  status: 'running',
                  startedAt: new Date(),
                  completedAt: null,
                  processed: mailbox.totalEmails || 0,
                  total: mailbox.totalEmails || 0,
                  analysisVersion: 2,
                  error: null
                });

                try {
                  const { CorrelationEngine } = await import('@/lib/analysis/correlationEngine');
                  const { ThreadEngine } = await import('@/lib/analysis/threadEngine');
                  
                  await ThreadEngine.reconstructThreads(mailbox.id);
                  await CorrelationEngine.runCorrelation(activeCaseId);
                  
                  await db.analysisJobs.update(jobId, { status: 'completed', completedAt: new Date(), processed: mailbox.totalEmails || 0 });
                } catch (e: any) {
                  await db.analysisJobs.update(jobId, { status: 'failed', error: e.message, completedAt: new Date() });
                }
              }}
            >
              Run Full Analysis
            </Button>
          </div>
          <div className="p-4 grid grid-cols-1 gap-4 text-sm font-mono">
            {jobs.length === 0 ? (
              <div className="text-muted-foreground text-xs italic">No analysis jobs have been run for this case.</div>
            ) : (
              jobs.sort((a, b) => (b.startedAt?.getTime() || 0) - (a.startedAt?.getTime() || 0)).map(job => (
                <div key={job.id} className="flex justify-between items-center border border-border/30 p-3 rounded bg-muted/5">
                  <div className="flex items-center gap-3">
                    {job.status === 'running' ? <RefreshCcw className="w-4 h-4 text-blue-500 animate-spin" /> :
                     job.status === 'completed' ? <CheckCircle className="w-4 h-4 text-green-500" /> :
                     job.status === 'failed' ? <XCircle className="w-4 h-4 text-destructive" /> :
                     <Clock className="w-4 h-4 text-muted-foreground" />}
                    <div>
                      <div className="font-bold uppercase tracking-wider text-xs">{job.type} Analysis</div>
                      <div className="text-[10px] text-muted-foreground">{job.startedAt?.toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded border ${
                      job.status === 'running' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                      job.status === 'completed' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                      job.status === 'failed' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                      'bg-muted/50 text-muted-foreground border-border/50'
                    }`}>
                      {job.status}
                    </span>
                    {job.error && <div className="text-[9px] text-destructive mt-1 max-w-[200px] truncate">{job.error}</div>}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
