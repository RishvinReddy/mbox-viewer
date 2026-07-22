import { useState, useEffect, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { AnomalyEngine, type Anomaly } from '@/lib/analysis/anomalyEngine';
import { useMailVaultStore } from '@/store';
import { AlertTriangle, ShieldAlert, FileWarning, Fingerprint, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

export function AnomaliesAnalysis() {
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');
  
  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];
  const { setSelectedEmailId, setViewMode } = useMailVaultStore();

  useEffect(() => {
    AnomalyEngine.analyzeDataset().then(setAnomalies);
  }, [emails.length]);

  const filteredAnomalies = useMemo(() => {
    if (filter === 'ALL') return anomalies;
    return anomalies.filter(a => a.severity.toUpperCase() === filter);
  }, [anomalies, filter]);

  const stats = useMemo(() => {
    return {
      high: anomalies.filter(a => a.severity === 'high').length,
      medium: anomalies.filter(a => a.severity === 'medium').length,
      low: anomalies.filter(a => a.severity === 'low').length,
      total: anomalies.length
    };
  }, [anomalies]);

  const handleAnomalyClick = (emailId: string) => {
    setSelectedEmailId(emailId);
    setViewMode('inbox');
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high': return <span className="bg-destructive/10 text-destructive border border-destructive/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest">High</span>;
      case 'medium': return <span className="bg-orange-500/10 text-orange-500 border border-orange-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest">Medium</span>;
      case 'low': return <span className="bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest">Low</span>;
      default: return <span className="bg-muted text-muted-foreground px-2 py-0.5 rounded text-[10px] uppercase tracking-widest">{severity}</span>;
    }
  };

  const getAnomalyIcon = (type: string) => {
    switch (type) {
      case 'auth_failure': return <ShieldAlert className="w-4 h-4 text-destructive" />;
      case 'identity_mismatch': return <Fingerprint className="w-4 h-4 text-orange-500" />;
      case 'suspicious_attachment': return <FileWarning className="w-4 h-4 text-destructive" />;
      default: return <AlertTriangle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 font-mono">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground">ANOMALY_DETECTION</h1>
          <p className="text-xs text-muted-foreground uppercase mt-1 tracking-wider">
            {stats.total} Total Findings • {stats.high} High Severity
          </p>
        </div>
        
        <div className="flex gap-2">
          {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-3 py-1 text-xs tracking-widest uppercase border rounded transition-colors ${
                filter === f 
                  ? 'bg-primary/20 text-primary border-primary/50' 
                  : 'bg-transparent border-border/40 text-muted-foreground hover:bg-muted/20'
              }`}
            >
              {f}
              <span className="opacity-50 ml-1">
                ({f === 'ALL' ? stats.total : f === 'HIGH' ? stats.high : f === 'MEDIUM' ? stats.medium : stats.low})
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
              <th className="px-6 py-3 w-32">Severity</th>
              <th className="px-6 py-3">Finding</th>
              <th className="px-6 py-3">Description</th>
              <th className="px-6 py-3 w-48 text-right">Related Record</th>
            </tr>
          </thead>
          <tbody>
            {filteredAnomalies.map(anomaly => {
              const email = emails.find(e => e.id === anomaly.emailId);
              
              return (
                <tr key={anomaly.id} className="border-b border-border/10 hover:bg-muted/5 transition-colors group">
                  <td className="px-6 py-4 text-center">
                    {getAnomalyIcon(anomaly.type)}
                  </td>
                  <td className="px-6 py-4">
                    {getSeverityBadge(anomaly.severity)}
                  </td>
                  <td className="px-6 py-4 font-bold text-foreground">
                    {anomaly.title}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground/80 max-w-[300px] truncate" title={anomaly.description}>
                    {anomaly.description}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleAnomalyClick(anomaly.emailId)}
                      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors bg-muted/20 hover:bg-primary/10 px-2 py-1 rounded border border-border/40 hover:border-primary/30"
                    >
                      <span className="truncate max-w-[120px]">{email?.subject || 'View Record'}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </button>
                  </td>
                </tr>
              );
            })}
            
            {filteredAnomalies.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground opacity-50 italic">
                  No anomalies detected matching the current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
