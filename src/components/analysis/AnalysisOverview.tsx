import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { AnomalyEngine, type Anomaly } from '@/lib/analysis/anomalyEngine';
import { AlertTriangle, ShieldAlert, FileWarning, Fingerprint, Activity } from 'lucide-react';
import { useMailVaultStore } from '@/store';

export function AnalysisOverview() {
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const { setAnalysisTab, setSelectedEmailId, setViewMode } = useMailVaultStore();

  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];
  const domains = useLiveQuery(() => db.domains.count(), []) || 0;
  const attachments = useLiveQuery(() => db.attachments.count(), []) || 0;
  
  const uniqueSenders = new Set(emails.map(e => e.from?.address).filter(Boolean)).size;

  useEffect(() => {
    AnomalyEngine.analyzeDataset().then(setAnomalies);
  }, [emails.length]); // Re-run when emails change

  const handleAnomalyClick = (emailId: string) => {
    setSelectedEmailId(emailId);
    setViewMode('inbox');
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-destructive bg-destructive/10 border-destructive/20';
      case 'medium': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'low': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      default: return 'text-muted-foreground bg-muted/10 border-border/40';
    }
  };

  const getAnomalyIcon = (type: string) => {
    switch (type) {
      case 'auth_failure': return <ShieldAlert className="w-4 h-4" />;
      case 'identity_mismatch': return <Fingerprint className="w-4 h-4" />;
      case 'suspicious_attachment': return <FileWarning className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 font-mono">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground mb-2">ANALYSIS_OVERVIEW</h1>
          <p className="text-muted-foreground text-xs uppercase tracking-widest">
            {emails.length > 0 ? `${new Date(emails[0]?.date || Date.now()).getFullYear()} - ${new Date(emails[emails.length - 1]?.date || Date.now()).getFullYear()}` : 'No Data'}
          </p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'EMAILS', value: emails.length },
          { label: 'SENDERS', value: uniqueSenders },
          { label: 'DOMAINS', value: domains },
          { label: 'ATTACHMENTS', value: attachments },
        ].map(kpi => (
          <div key={kpi.label} className="bg-card border border-border/50 rounded-lg p-4 flex flex-col items-center justify-center text-center hover:border-primary/50 transition-colors">
            <span className="text-3xl font-bold text-foreground mb-1">{kpi.value}</span>
            <span className="text-[10px] tracking-widest text-muted-foreground opacity-80">{kpi.label}</span>
          </div>
        ))}
      </div>

      {/* Attention Required */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold tracking-widest uppercase text-destructive flex items-center gap-2 border-b border-destructive/20 pb-2">
          <AlertTriangle className="w-4 h-4" />
          ATTENTION REQUIRED
        </h2>
        
        {anomalies.length === 0 ? (
          <div className="text-sm text-muted-foreground p-8 text-center bg-card/30 border border-border/30 rounded-lg">
            No deterministic anomalies detected in the current dataset.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {anomalies.slice(0, 8).map(anomaly => (
              <div 
                key={anomaly.id} 
                onClick={() => handleAnomalyClick(anomaly.emailId)}
                className={`p-3 rounded-lg border flex gap-3 cursor-pointer transition-colors ${getSeverityColor(anomaly.severity)} hover:brightness-110`}
              >
                <div className="shrink-0 mt-0.5">
                  {getAnomalyIcon(anomaly.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-xs uppercase tracking-wider mb-1">{anomaly.title}</div>
                  <div className="text-[10px] opacity-80 truncate">{anomaly.description}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Activity Chart Stub */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold tracking-widest uppercase text-primary border-b border-primary/20 pb-2">
          COMMUNICATION ACTIVITY
        </h2>
        <div className="h-48 bg-card border border-border/50 rounded-lg flex flex-col items-center justify-center text-muted-foreground opacity-50 relative overflow-hidden">
          <Activity className="w-12 h-12 mb-3 opacity-20" />
          <div className="text-xs uppercase tracking-widest font-bold">TIMELINE VISUALIZATION</div>
          <div className="text-[10px] opacity-70 mt-1">Select Timeline tab for detailed views</div>
          <button 
            onClick={() => setAnalysisTab('timeline')}
            className="absolute inset-0 w-full h-full"
          />
        </div>
      </div>
    </div>
  );
}
