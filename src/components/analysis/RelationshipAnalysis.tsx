import { useState, useEffect, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { CorrelationEngine, type CorrelationRelationship } from '@/lib/analysis/correlationEngine';
import { useMailVaultStore } from '@/store';
import { GitCommit, ExternalLink, ShieldAlert, Fingerprint } from 'lucide-react';

export function RelationshipAnalysis() {
  const { activeCaseId, setSelectedEmailId, setViewMode } = useMailVaultStore();
  const [relationships, setRelationships] = useState<CorrelationRelationship[]>([]);
  const [view, setView] = useState<'TABLE' | 'GRAPH'>('TABLE');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];

  useEffect(() => {
    if (!activeCaseId) return;
    setIsAnalyzing(true);
    CorrelationEngine.runCorrelation(activeCaseId).then(data => {
      setRelationships(data);
      setIsAnalyzing(false);
    });
  }, [activeCaseId]);

  const handleEmailClick = (emailId: string) => {
    setSelectedEmailId(emailId);
    setViewMode('inbox');
  };

  if (!activeCaseId) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground font-mono p-8 text-center">
        Please start or select an investigation case to view cross-email correlations.
      </div>
    );
  }

  if (isAnalyzing) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground font-mono p-8">
        <GitCommit className="w-8 h-8 text-primary animate-pulse mb-4" />
        <div>Computing cross-email correlation matrix...</div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-background font-mono overflow-hidden">
      <div className="p-6 border-b border-border/40 shrink-0 flex justify-between items-end bg-sidebar/30">
        <div>
          <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground flex items-center gap-3">
            <GitCommit className="w-6 h-6 text-primary" />
            Cross-Email Correlation
          </h1>
          <p className="text-xs text-muted-foreground uppercase mt-2 tracking-wider">
            {relationships.length} Strong/Medium Relationships Discovered
          </p>
        </div>
        
        <div className="flex gap-2 bg-muted/20 p-1 rounded border border-border/30">
          <button
            onClick={() => setView('TABLE')}
            className={`px-4 py-1.5 text-[10px] tracking-widest uppercase rounded transition-colors ${
              view === 'TABLE' ? 'bg-primary text-primary-foreground font-bold' : 'text-muted-foreground hover:bg-muted/50'
            }`}
          >
            Correlation Table
          </button>
          <button
            onClick={() => setView('GRAPH')}
            className={`px-4 py-1.5 text-[10px] tracking-widest uppercase rounded transition-colors ${
              view === 'GRAPH' ? 'bg-primary text-primary-foreground font-bold' : 'text-muted-foreground hover:bg-muted/50'
            }`}
          >
            Graph Explorer
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {view === 'TABLE' ? (
          <div className="max-w-6xl mx-auto">
            {relationships.length === 0 ? (
              <div className="text-center p-12 text-muted-foreground opacity-50 italic border border-dashed border-border/50 rounded-lg">
                No high-confidence correlations found between emails.
              </div>
            ) : (
              <div className="space-y-4">
                {relationships.map((rel, idx) => {
                  const e1 = emails.find(e => e.id === rel.sourceEmailId);
                  const e2 = emails.find(e => e.id === rel.targetEmailId);
                  if (!e1 || !e2) return null;

                  return (
                    <div key={idx} className="bg-card border border-border/50 rounded-lg shadow-sm overflow-hidden flex flex-col">
                      <div className="p-3 border-b border-border/20 flex justify-between items-center bg-muted/5">
                        <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded border ${
                          rel.strength === 'HIGH' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                          'bg-orange-500/10 text-orange-500 border-orange-500/20'
                        }`}>
                          {rel.strength} CONFIDENCE
                        </span>
                        <div className="flex gap-2">
                          <button onClick={() => handleEmailClick(e1.id)} className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
                            Email A <ExternalLink className="w-3 h-3" />
                          </button>
                          <span className="text-muted-foreground/30">|</span>
                          <button onClick={() => handleEmailClick(e2.id)} className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
                            Email B <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <div className="p-4 grid grid-cols-[1fr_auto_1fr] gap-6 items-center">
                        <div className="text-sm truncate">
                          <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Email A</div>
                          <div className="font-bold text-primary truncate" title={e1.subject || 'No Subject'}>{e1.subject || 'No Subject'}</div>
                          <div className="text-muted-foreground text-xs truncate mt-1">From: {e1.from?.address || 'Unknown'}</div>
                        </div>
                        
                        <div className="flex flex-col items-center justify-center border border-border/50 bg-background rounded-lg p-3 w-64 shrink-0 shadow-sm relative">
                          <div className="absolute -left-6 top-1/2 w-6 h-px bg-border/50 border-dashed"></div>
                          <div className="absolute -right-6 top-1/2 w-6 h-px bg-border/50 border-dashed"></div>
                          <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1">
                            <Fingerprint className="w-3 h-3" /> Shared Indicators
                          </div>
                          <div className="flex flex-col gap-1.5 w-full text-xs">
                            {rel.sharedIndicators.map((ind, i) => (
                              <div key={i} className="flex justify-between border-b border-border/20 pb-1 last:border-0 last:pb-0">
                                <span className="opacity-70 truncate max-w-[120px] capitalize">{ind.type}</span>
                                <span className={`font-bold truncate max-w-[120px] ${ind.strength === 'HIGH' ? 'text-destructive' : 'text-orange-500'}`} title={ind.value}>
                                  {ind.value}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="text-sm truncate text-right">
                          <div className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Email B</div>
                          <div className="font-bold text-primary truncate" title={e2.subject || 'No Subject'}>{e2.subject || 'No Subject'}</div>
                          <div className="text-muted-foreground text-xs truncate mt-1">From: {e2.from?.address || 'Unknown'}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="w-full h-full border border-border/50 rounded-lg flex items-center justify-center bg-sidebar/10 relative overflow-hidden">
            <div className="absolute top-4 left-4 p-4 bg-background border border-border/50 rounded-lg shadow-xl text-xs max-w-xs z-10">
              <h3 className="font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-primary" /> Graph Scope
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-4">
                Node-link visualization is strictly scoped to the top 50 highly-correlated clusters to prevent visual noise. 
              </p>
              <div className="space-y-1 opacity-70">
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Email Node</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-destructive"></div> High-Value Indicator</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-orange-500"></div> Medium-Value Indicator</div>
              </div>
            </div>
            
            {/* Dynamic Graph Visualizer */}
            <div className="relative w-full h-full min-h-[500px]">
              <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
                {relationships.map((rel, idx) => {
                  const e1 = emails.find(e => e.id === rel.sourceEmailId);
                  const e2 = emails.find(e => e.id === rel.targetEmailId);
                  if (!e1 || !e2) return null;

                  // Find positions
                  const emailsList = Array.from(new Set(relationships.flatMap(r => [r.sourceEmailId, r.targetEmailId])));
                  const index1 = emailsList.indexOf(rel.sourceEmailId);
                  const index2 = emailsList.indexOf(rel.targetEmailId);
                  
                  if (index1 === -1 || index2 === -1) return null;

                  const angle1 = (index1 / emailsList.length) * 2 * Math.PI;
                  const x1 = 300 + 200 * Math.cos(angle1);
                  const y1 = 250 + 200 * Math.sin(angle1);

                  const angle2 = (index2 / emailsList.length) * 2 * Math.PI;
                  const x2 = 300 + 200 * Math.cos(angle2);
                  const y2 = 250 + 200 * Math.sin(angle2);

                  return (
                    <line key={`edge-${idx}`} x1={x1 + 48} y1={y1 + 24} x2={x2 + 48} y2={y2 + 24} stroke={rel.strength === 'HIGH' ? '#ef4444' : '#f97316'} strokeWidth={rel.strength === 'HIGH' ? 2 : 1} strokeDasharray="4 4" />
                  );
                })}
              </svg>
              
              {/* Render Nodes */}
              {Array.from(new Set(relationships.flatMap(r => [r.sourceEmailId, r.targetEmailId]))).map((emailId, idx, arr) => {
                const email = emails.find(e => e.id === emailId);
                if (!email) return null;

                const angle = (idx / arr.length) * 2 * Math.PI;
                const x = 300 + 200 * Math.cos(angle);
                const y = 250 + 200 * Math.sin(angle);

                return (
                  <div 
                    key={emailId}
                    onClick={() => handleEmailClick(emailId)}
                    className="absolute bg-background border-2 border-blue-500 rounded p-2 text-[10px] w-24 text-center cursor-pointer hover:border-blue-400 transition-colors shadow-lg"
                    style={{ left: x, top: y, transform: 'translate(-50%, -50%)' }}
                  >
                    <div className="truncate font-bold text-primary" title={email.subject || 'No Subject'}>{email.subject || 'No Subject'}</div>
                    <span className="opacity-50 truncate block mt-1">{email.from?.address}</span>
                  </div>
                );
              })}

              {/* Render Shared Indicators in the middle */}
              {(() => {
                // Group shared indicators
                const indicatorCounts = new Map<string, { type: string, value: string, strength: string, count: number }>();
                relationships.forEach(rel => {
                  rel.sharedIndicators.forEach(ind => {
                    const key = `${ind.type}::${ind.value}`;
                    if (!indicatorCounts.has(key)) {
                      indicatorCounts.set(key, { ...ind, count: 0 });
                    }
                    indicatorCounts.get(key)!.count++;
                  });
                });

                const indList = Array.from(indicatorCounts.values()).sort((a, b) => b.count - a.count).slice(0, 5);

                return indList.map((ind, idx, arr) => {
                  const angle = (idx / arr.length) * 2 * Math.PI;
                  const x = 300 + 60 * Math.cos(angle);
                  const y = 250 + 60 * Math.sin(angle);
                  const isHigh = ind.strength === 'HIGH';

                  return (
                    <div 
                      key={`ind-${idx}`}
                      className={`absolute ${isHigh ? 'bg-destructive/10 text-destructive border-destructive' : 'bg-orange-500/10 text-orange-500 border-orange-500'} border rounded-full p-2 text-[10px] w-20 h-20 flex items-center justify-center text-center shadow-lg transition-colors font-bold flex-col gap-1 z-10`}
                      style={{ left: x, top: y, transform: 'translate(-50%, -50%)' }}
                      title={`${ind.type}: ${ind.value}`}
                    >
                      <Fingerprint className="w-4 h-4" />
                      <span className="truncate w-full px-1">{ind.type}</span>
                      <span className="opacity-70 text-[8px] truncate w-full px-1">{ind.value}</span>
                    </div>
                  );
                });
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
