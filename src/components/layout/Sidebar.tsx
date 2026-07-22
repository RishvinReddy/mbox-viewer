import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Inbox, Tag, BarChart3, Paperclip, Clock, FileText, Shield, Network, Activity, Globe, AlertTriangle, Fingerprint, MessageSquare, Link, GitCompare } from 'lucide-react';
import { format } from 'date-fns';
import { useMailVaultStore, type AnalysisTab } from '@/store';

const TABS: { id: AnalysisTab; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'communication', label: 'Communication', icon: Network },
  { id: 'timeline', label: 'Timeline', icon: Activity },
  { id: 'relationships', label: 'Relationships', icon: Network },
  { id: 'domains', label: 'Domains', icon: Globe },
  { id: 'attachments', label: 'Attachments', icon: Paperclip },
  { id: 'authentication', label: 'Authentication', icon: Shield },
  { id: 'anomalies', label: 'Anomalies', icon: AlertTriangle },
  { id: 'indicators', label: 'Indicators', icon: Fingerprint },
  { id: 'threads', label: 'Threads', icon: MessageSquare },
  { id: 'links', label: 'Link Analysis', icon: Link },
  { id: 'compare', label: 'Compare', icon: GitCompare },
];

export function Sidebar() {
  const { viewMode, setViewMode, analysisTab, setAnalysisTab } = useMailVaultStore();
  
  const emails = useLiveQuery(() => db.emails.toArray(), []) || [];
  const attachmentsCount = useLiveQuery(() => db.attachments.count(), []) || 0;

  const uniqueActors = new Set();
  let minDate = new Date();
  let maxDate = new Date(0);
  let fileHash = '';

  let evidenceCount = 0;
  let emailWithAttachmentsCount = 0;

  emails.forEach(e => {
    if (e.from?.address) uniqueActors.add(e.from.address);
    if (e.date) {
      const eDate = new Date(e.date);
      if (eDate < minDate) minDate = eDate;
      if (eDate > maxDate) maxDate = eDate;
    }
    if (!fileHash && e.hash) fileHash = e.hash;
    if (e.isStarred) evidenceCount++;
    if (e.hasAttachments) emailWithAttachmentsCount++;
  });

  const dateRangeStr = emails.length > 0 
    ? `${format(minDate, 'MM/dd/yyyy')} - ${format(maxDate, 'MM/dd/yyyy')}`
    : 'N/A';

  const getNavClass = (mode: string) => {
    const isActive = viewMode === mode;
    return `flex items-center justify-between px-4 py-2 transition-colors text-left w-full border-l-4 ${
      isActive 
        ? 'bg-primary/20 text-primary border-primary hover:bg-primary/30' 
        : 'hover:bg-muted/10 border-transparent text-muted-foreground'
    }`;
  };

  const getIconClass = (mode: string) => {
    const isActive = viewMode === mode;
    return `w-4 h-4 shrink-0 ${isActive ? '' : 'opacity-50'}`;
  };

  const getTextClass = (mode: string) => {
    const isActive = viewMode === mode;
    return `${isActive ? 'font-bold underline decoration-primary underline-offset-4' : 'underline decoration-muted-foreground/30 underline-offset-4 opacity-70'}`;
  };

  const getBadgeClass = (mode: string) => {
    const isActive = viewMode === mode;
    return isActive 
      ? 'bg-background text-primary px-1.5 rounded-full font-bold text-[9px]' 
      : 'opacity-50 text-[9px]';
  };

  return (
    <div className="h-full bg-sidebar flex flex-col font-mono text-[11px] tracking-wider text-muted-foreground uppercase overflow-hidden">
      <div className="flex-1 py-6 flex flex-col gap-8">
        
        {/* Navigation */}
        <div className="flex flex-col gap-1">
          <button onClick={() => setViewMode('inbox')} className={getNavClass('inbox')}>
            <div className="flex items-center gap-3">
              <Inbox className={getIconClass('inbox')} />
              <span className={getTextClass('inbox')}>INBOX</span>
            </div>
            <span className={getBadgeClass('inbox')}>{emails.length}</span>
          </button>
          
          <button onClick={() => setViewMode('evidence')} className={getNavClass('evidence')}>
            <div className="flex items-center gap-3">
              <Tag className={getIconClass('evidence')} />
              <span className={getTextClass('evidence')}>TAGGED_EVIDENCE</span>
            </div>
            <span className={getBadgeClass('evidence')}>{evidenceCount}</span>
          </button>
          
          <button onClick={() => setViewMode('timeline')} className={getNavClass('timeline')}>
            <div className="flex items-center gap-3">
              <Clock className={getIconClass('timeline')} />
              <span className={getTextClass('timeline')}>TIMELINE</span>
            </div>
          </button>

          <button onClick={() => setViewMode('analysis')} className={getNavClass('analysis')}>
            <div className="flex items-center gap-3">
              <BarChart3 className={getIconClass('analysis')} />
              <span className={getTextClass('analysis')}>ANALYSIS</span>
            </div>
          </button>
          
          <div className="flex flex-col gap-0.5 mt-1 mb-2">
            {TABS.map(tab => {
              const isActive = tab.id === analysisTab && viewMode === 'analysis';
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setViewMode('analysis');
                    setAnalysisTab(tab.id);
                  }}
                  className={`flex items-center justify-between px-4 py-2 transition-colors text-left w-full pl-12 ${
                    isActive
                      ? 'text-primary font-bold bg-primary/5'
                      : 'hover:bg-muted/10 text-muted-foreground opacity-80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? '' : 'opacity-50'}`} />
                    <span className={isActive ? 'underline decoration-primary underline-offset-4' : 'opacity-80'}>
                      {tab.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <button onClick={() => setViewMode('attachments')} className={getNavClass('attachments')}>
            <div className="flex items-center gap-3">
              <Paperclip className={getIconClass('attachments')} />
              <span className={getTextClass('attachments')}>ATTACHMENTS</span>
            </div>
            <span className={getBadgeClass('attachments')}>{emailWithAttachmentsCount}</span>
          </button>
        </div>

        {/* Case Management */}
        <div className="px-4">
          <h3 className="mb-2 opacity-50 font-bold">CASE_MANAGEMENT</h3>
          <div className="flex flex-col gap-1 -mx-4">
            <button onClick={() => setViewMode('manifest')} className={getNavClass('manifest')}>
              <div className="flex items-center gap-3">
                <FileText className={getIconClass('manifest')} />
                <span className={getTextClass('manifest')}>EVIDENCE_MANIFEST</span>
              </div>
            </button>
          </div>
        </div>

        {/* Dataset Stats */}
        <div className="px-4">
          <h3 className="mb-4 opacity-50 font-bold">DATASET_STATS</h3>
          <div className="flex flex-col gap-3 opacity-80">
            <div className="flex justify-between items-center">
              <span>TOTAL_RECORDS</span>
              <span className="text-primary font-bold">{emails.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>UNIQUE_ACTORS</span>
              <span className="text-primary font-bold">{uniqueActors.size}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>TOTAL_PAYLOADS</span>
              <span className="text-primary font-bold">{attachmentsCount}</span>
            </div>
            <div className="flex flex-col gap-1 mt-2">
              <span className="opacity-70">DATE_RANGE</span>
              <span className="text-[10px] text-muted-foreground normal-case">{dateRangeStr}</span>
            </div>
          </div>
        </div>

        {/* File Hash */}
        {fileHash && (
          <div className="px-4 mt-auto">
            <h3 className="mb-2 opacity-50 font-bold">FILE_HASH (SHA-256)</h3>
            <div className="p-2 border border-border/50 bg-background/50 rounded-sm text-[9px] break-all leading-relaxed text-muted-foreground/70">
              {fileHash}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-border/20 text-center opacity-50 text-[9px]">
        <a href="https://rishvinreddy.vercel.app" target="_blank" rel="noopener noreferrer" className="font-bold uppercase tracking-widest hover:text-primary transition-colors hover:underline">
          MBOX Viewer • Rishvin Reddy
        </a>
      </div>
    </div>
  );
}
