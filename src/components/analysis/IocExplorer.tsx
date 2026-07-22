import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Search, Fingerprint, Plus, Mail } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { useMailVaultStore } from '@/store';
import type { Indicator, IndicatorObservation } from '@/types';

export function IocExplorer() {
  const { activeCaseId, setSelectedEmailId, setViewMode } = useMailVaultStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedIocId, setSelectedIocId] = useState<string | null>(null);

  const iocs = useLiveQuery(() => db.iocs.toArray(), []) || [];
  
  const selectedIoc = useMemo(() => iocs.find(i => i.id === selectedIocId), [iocs, selectedIocId]);
  
  const observations = useLiveQuery(
    () => selectedIocId ? db.iocObservations.where('indicatorId').equals(selectedIocId).toArray() : [],
    [selectedIocId]
  ) || [];

  const filteredIocs = useMemo(() => {
    return iocs.filter(ioc => {
      const matchesSearch = ioc.normalizedValue.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = selectedType === 'All' || ioc.type.toLowerCase() === selectedType.toLowerCase();
      return matchesSearch && matchesType;
    }).sort((a, b) => b.observationCount - a.observationCount);
  }, [iocs, searchQuery, selectedType]);

  const handlePromoteToEvidence = async () => {
    if (!selectedIoc || !activeCaseId) return;
    
    // Check if already evidence
    const existing = await db.evidence
      .where('caseId').equals(activeCaseId)
      .filter(e => e.itemId === selectedIoc.id)
      .first();
      
    if (!existing) {
      await db.evidence.put({
        id: crypto.randomUUID(),
        caseId: activeCaseId,
        type: 'indicator',
        itemId: selectedIoc.id,
        taggedAt: new Date(),
        notes: `Promoted from IOC Explorer. Value: ${selectedIoc.displayValue}`
      });
      alert('Indicator added to Case Evidence.');
    } else {
      alert('Indicator is already in Case Evidence.');
    }
  };

  const types = ['All', 'Email', 'Domain', 'IPv4', 'URL', 'SHA256', 'Message-ID'];

  if (selectedIoc) {
    // Detail View
    const obsBySource = observations.reduce((acc, obs) => {
      const key = obs.field || obs.source;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return (
      <div className="flex h-full font-mono text-sm overflow-hidden bg-background">
        <div className="flex-1 overflow-auto p-8 border-r border-border/40">
          <Button variant="outline" size="sm" onClick={() => setSelectedIocId(null)} className="mb-6">
            &larr; Back to List
          </Button>
          
          <div className="mb-8">
            <h1 className="text-2xl font-bold mb-2 break-all">{selectedIoc.displayValue}</h1>
            <div className="flex gap-4 uppercase text-xs tracking-widest text-muted-foreground">
              <span className="px-2 py-0.5 rounded-sm bg-primary/10 text-primary border border-primary/20">
                {selectedIoc.type}
              </span>
              <span>OBSERVATIONS: {selectedIoc.observationCount}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-bold border-b border-border/50 pb-2 mb-4 uppercase tracking-widest text-xs">Timeline</h3>
              <div className="space-y-2 text-muted-foreground">
                <div className="flex justify-between">
                  <span>First Seen</span>
                  <span className="text-foreground">{selectedIoc.firstSeen?.toLocaleString() || 'Unknown'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Last Seen</span>
                  <span className="text-foreground">{selectedIoc.lastSeen?.toLocaleString() || 'Unknown'}</span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="font-bold border-b border-border/50 pb-2 mb-4 uppercase tracking-widest text-xs">Observed As</h3>
              <div className="space-y-2">
                {Object.entries(obsBySource).sort((a, b) => b[1] - a[1]).map(([source, count]) => (
                  <div key={source} className="flex justify-between text-muted-foreground">
                    <span className="capitalize">{source}</span>
                    <span className="text-foreground font-bold">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <Button onClick={handlePromoteToEvidence} disabled={!activeCaseId} className="gap-2">
              <Plus className="w-4 h-4" /> Add to Case Evidence
            </Button>
            {!activeCaseId && (
              <span className="text-xs text-muted-foreground flex items-center">
                (Start an investigation to add evidence)
              </span>
            )}
          </div>
        </div>

        <div className="w-1/3 bg-sidebar/30 overflow-auto p-4 flex flex-col">
          <h3 className="font-bold border-b border-border/50 pb-2 mb-4 uppercase tracking-widest text-xs sticky top-0 bg-sidebar/30 pt-2">
            Related Emails ({observations.length})
          </h3>
          <div className="flex flex-col gap-2">
            {observations.slice(0, 50).map((obs) => (
              <div 
                key={obs.id} 
                className="p-3 border border-border/50 rounded-sm bg-background/50 hover:border-primary/50 cursor-pointer text-xs"
                onClick={() => {
                  setSelectedEmailId(obs.emailId);
                  setViewMode('inbox');
                }}
              >
                <div className="flex items-center gap-2 mb-1 text-primary">
                  <Mail className="w-3 h-3" />
                  <span className="uppercase tracking-wider">{obs.source}</span>
                </div>
                <div className="text-muted-foreground truncate">
                  ID: {obs.emailId}
                </div>
              </div>
            ))}
            {observations.length > 50 && (
              <div className="text-center p-2 text-muted-foreground text-xs">
                Showing first 50 observations...
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Master List View
  return (
    <div className="flex flex-col h-full font-mono bg-background">
      <div className="p-6 border-b border-border/40 shrink-0 bg-sidebar/30">
        <div className="flex justify-between items-end mb-6">
          <div>
            <h1 className="text-xl font-bold uppercase tracking-widest flex items-center gap-3">
              <Fingerprint className="text-primary w-5 h-5" />
              Indicator Explorer
            </h1>
            <div className="text-sm text-muted-foreground mt-1 uppercase tracking-wider">
              {iocs.length} Total Indicators
            </div>
          </div>
        </div>
        
        <div className="flex gap-4 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search indicators..." 
              className="pl-9 bg-background"
            />
          </div>
          <div className="flex gap-2">
            {types.map(t => (
              <Button 
                key={t}
                variant={selectedType === t ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedType(t)}
                className="uppercase tracking-widest text-xs"
              >
                {t}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-sidebar/80 backdrop-blur-md text-xs uppercase tracking-widest text-muted-foreground border-b border-border/50">
            <tr>
              <th className="px-6 py-3 font-normal">Type</th>
              <th className="px-6 py-3 font-normal">Indicator</th>
              <th className="px-6 py-3 font-normal text-right">Observations</th>
              <th className="px-6 py-3 font-normal">First Seen</th>
            </tr>
          </thead>
          <tbody>
            {filteredIocs.map(ioc => (
              <tr 
                key={ioc.id}
                onClick={() => setSelectedIocId(ioc.id)}
                className="border-b border-border/20 hover:bg-muted/10 cursor-pointer transition-colors"
              >
                <td className="px-6 py-3">
                  <span className="px-2 py-0.5 rounded-sm bg-primary/10 text-primary border border-primary/20 text-xs uppercase">
                    {ioc.type}
                  </span>
                </td>
                <td className="px-6 py-3 font-bold truncate max-w-[300px]" title={ioc.displayValue}>
                  {ioc.displayValue}
                </td>
                <td className="px-6 py-3 text-right font-bold text-primary">
                  {ioc.observationCount}
                </td>
                <td className="px-6 py-3 text-muted-foreground text-xs">
                  {ioc.firstSeen?.toLocaleDateString() || 'Unknown'}
                </td>
              </tr>
            ))}
            {filteredIocs.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                  No indicators found matching the criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
