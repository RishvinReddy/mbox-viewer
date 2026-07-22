import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useMailVaultStore } from '@/store';
import { ShieldAlert, Fingerprint, FileWarning, ExternalLink, Activity, CheckCircle, XCircle, ChevronRight, AlertTriangle } from 'lucide-react';

export function AnomaliesAnalysis() {
  const { activeCaseId, setSelectedEmailId, setViewMode } = useMailVaultStore();
  const [filterStatus, setFilterStatus] = useState<'new' | 'reviewed' | 'dismissed' | 'promoted' | 'ALL'>('new');
  
  const detections = useLiveQuery(
    () => activeCaseId ? db.detections.where('caseId').equals(activeCaseId).toArray() : [],
    [activeCaseId]
  ) || [];
  
  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];

  const filteredDetections = useMemo(() => {
    let list = detections;
    if (filterStatus !== 'ALL') {
      list = list.filter(d => d.status === filterStatus);
    }
    // Sort by severity (high -> medium -> low -> info)
    const severityOrder = { 'high': 0, 'medium': 1, 'low': 2, 'info': 3 };
    return list.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
  }, [detections, filterStatus]);

  const stats = useMemo(() => {
    return {
      new: detections.filter(d => d.status === 'new').length,
      reviewed: detections.filter(d => d.status === 'reviewed').length,
      dismissed: detections.filter(d => d.status === 'dismissed').length,
      promoted: detections.filter(d => d.status === 'promoted').length,
      total: detections.length
    };
  }, [detections]);

  const handleUpdateStatus = async (id: string, status: 'new' | 'reviewed' | 'dismissed' | 'promoted') => {
    await db.detections.update(id, { status });
  };

  const handlePromoteToFinding = async (detection: any) => {
    const findingId = crypto.randomUUID();
    await db.findings.put({
      id: findingId,
      caseId: detection.caseId,
      title: detection.title,
      description: detection.description + ` (Promoted from Detection ${detection.ruleId})`,
      severity: detection.severity === 'info' ? 'Informational' : 
                detection.severity === 'low' ? 'Low' : 
                detection.severity === 'medium' ? 'Medium' : 'High',
      indicators: [],
      createdAt: new Date(),
      updatedAt: new Date()
    });
    await handleUpdateStatus(detection.id, 'promoted');
    alert('Detection promoted to Finding.');
  };

  const handleEmailClick = (emailId: string | null) => {
    if (!emailId) return;
    setSelectedEmailId(emailId);
    setViewMode('inbox');
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high': return <span className="bg-destructive/10 text-destructive border border-destructive/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest">High</span>;
      case 'medium': return <span className="bg-orange-500/10 text-orange-500 border border-orange-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest">Medium</span>;
      case 'low': return <span className="bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest">Low</span>;
      case 'info': return <span className="bg-blue-500/10 text-blue-500 border border-blue-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest">Info</span>;
      default: return <span className="bg-muted text-muted-foreground px-2 py-0.5 rounded text-[10px] uppercase tracking-widest">{severity}</span>;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'authentication': return <ShieldAlert className="w-4 h-4 text-destructive" />;
      case 'identity': return <Fingerprint className="w-4 h-4 text-orange-500" />;
      case 'attachment': return <FileWarning className="w-4 h-4 text-destructive" />;
      case 'temporal': return <Activity className="w-4 h-4 text-blue-500" />;
      case 'structure': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      default: return <AlertTriangle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  if (!activeCaseId) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground font-mono">
        Please start or select an investigation case to view detections.
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-background font-mono overflow-hidden">
      <div className="p-6 border-b border-border/40 shrink-0 flex justify-between items-end bg-sidebar/30">
        <div>
          <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground flex items-center gap-3">
            <Activity className="w-6 h-6 text-primary" />
            Detection Review
          </h1>
          <p className="text-xs text-muted-foreground uppercase mt-2 tracking-wider">
            Review automatically generated baseline observations
          </p>
        </div>
        
        <div className="flex gap-2">
          {['new', 'reviewed', 'dismissed', 'promoted', 'ALL'].map(f => (
            <button
              key={f}
              onClick={() => setFilterStatus(f as any)}
              className={`px-3 py-1.5 text-[10px] tracking-widest uppercase border rounded transition-colors flex items-center gap-2 ${
                filterStatus === f 
                  ? 'bg-primary/20 text-primary border-primary/50' 
                  : 'bg-transparent border-border/40 text-muted-foreground hover:bg-muted/20'
              }`}
            >
              {f}
              <span className={`px-1.5 py-0.5 rounded-sm ${filterStatus === f ? 'bg-primary/20' : 'bg-muted/50'}`}>
                {f === 'ALL' ? stats.total : stats[f as keyof typeof stats]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-6xl mx-auto space-y-4">
          {filteredDetections.map(detection => {
            const email = emails.find(e => e.id === detection.emailId);
            
            return (
              <div key={detection.id} className="bg-card border border-border/50 rounded-lg shadow-sm flex flex-col overflow-hidden">
                <div className="p-4 border-b border-border/20 flex justify-between items-start bg-muted/5">
                  <div className="flex gap-4">
                    <div className="mt-1">
                      {getCategoryIcon(detection.category)}
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-bold text-foreground text-sm uppercase tracking-wider">{detection.ruleId}</span>
                        <span className="text-muted-foreground text-xs">v{detection.ruleVersion}</span>
                        {getSeverityBadge(detection.severity)}
                      </div>
                      <h3 className="text-lg font-bold text-primary mb-1">{detection.title}</h3>
                      <p className="text-sm text-muted-foreground max-w-3xl">{detection.description}</p>
                    </div>
                  </div>
                  
                  <div className="text-right flex flex-col items-end gap-2">
                    <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded border ${
                      detection.status === 'new' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                      detection.status === 'reviewed' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                      detection.status === 'promoted' ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' :
                      'bg-muted/50 text-muted-foreground border-border/50'
                    }`}>
                      {detection.status}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {detection.createdAt.toLocaleString()}
                    </span>
                  </div>
                </div>
                
                <div className="p-4 bg-background flex justify-between items-end">
                  <div className="flex-1">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Evidence Context</h4>
                    <pre className="text-[10px] text-muted-foreground bg-muted/20 p-2 rounded border border-border/30 max-w-2xl overflow-auto max-h-24">
                      {JSON.stringify(detection.evidence, null, 2)}
                    </pre>
                  </div>
                  
                  <div className="flex flex-col items-end gap-4 shrink-0 ml-6">
                    {detection.emailId && (
                      <button 
                        onClick={() => handleEmailClick(detection.emailId)}
                        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors bg-muted/20 hover:bg-primary/10 px-3 py-1.5 rounded border border-border/40 hover:border-primary/30"
                      >
                        <span className="truncate max-w-[200px]">{email?.subject || 'View Related Email'}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </button>
                    )}
                    
                    <div className="flex gap-2">
                      {detection.status !== 'dismissed' && (
                        <button 
                          onClick={() => handleUpdateStatus(detection.id, 'dismissed')}
                          className="flex items-center gap-1 text-[10px] uppercase tracking-widest px-3 py-1.5 border border-border/40 rounded hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-colors"
                        >
                          <XCircle className="w-3 h-3" /> Dismiss
                        </button>
                      )}
                      
                      {detection.status === 'new' && (
                        <button 
                          onClick={() => handleUpdateStatus(detection.id, 'reviewed')}
                          className="flex items-center gap-1 text-[10px] uppercase tracking-widest px-3 py-1.5 border border-border/40 rounded hover:bg-green-500/10 hover:text-green-500 hover:border-green-500/30 transition-colors"
                        >
                          <CheckCircle className="w-3 h-3" /> Mark Reviewed
                        </button>
                      )}
                      
                      {detection.status !== 'promoted' && (
                        <button 
                          onClick={() => handlePromoteToFinding(detection)}
                          className="flex items-center gap-1 text-[10px] uppercase tracking-widest px-3 py-1.5 border border-primary/40 text-primary bg-primary/10 rounded hover:bg-primary hover:text-primary-foreground transition-colors font-bold"
                        >
                          Promote to Finding <ChevronRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          
          {filteredDetections.length === 0 && (
            <div className="text-center p-12 text-muted-foreground opacity-50 italic border border-dashed border-border/50 rounded-lg">
              No detections matching the current filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
