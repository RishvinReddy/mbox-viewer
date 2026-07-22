import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useMailVaultStore } from '@/store';
import { Briefcase, Plus, AlertCircle, Clock, Tag, Fingerprint } from 'lucide-react';
import { Button } from '../ui/button';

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
  const iocsCount = useLiveQuery(() => db.iocs.count(), []) || 0; // IOCs are global per session for now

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
    if (mailbox) {
      await db.caseMailboxes.put({
        id: crypto.randomUUID(),
        caseId: newId,
        mailboxId: mailbox.id,
        addedAt: new Date()
      });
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
      </div>
    </div>
  );
}
