import { useMailVaultStore } from '@/store';
import { AnalysisOverview } from './AnalysisOverview';
import { AuthenticationAnalysis } from './AuthenticationAnalysis';
import { CommunicationAnalysis } from './CommunicationAnalysis';
import { IndicatorsAnalysis } from './IndicatorsAnalysis';
import { RelationshipAnalysis } from './RelationshipAnalysis';
import { CompareAnalysis } from './CompareAnalysis';
import { TimelineExplorer } from '../timeline/TimelineExplorer';
import { DomainAnalysis } from './DomainAnalysis';
import { AttachmentAnalysis } from './AttachmentAnalysis';
import { AnomaliesAnalysis } from './AnomaliesAnalysis';
import { ThreadAnalysis } from './ThreadAnalysis';
import { LinkAnalysis } from './LinkAnalysis';
import { IocExplorer } from './IocExplorer';
import { Activity } from 'lucide-react';

export function AnalysisWorkspace() {
  const { analysisTab } = useMailVaultStore();

  const renderContent = () => {
    switch (analysisTab) {
      case 'overview':
        return <AnalysisOverview />;
      case 'authentication':
        return <AuthenticationAnalysis />;
      case 'communication':
        return <CommunicationAnalysis />;
      case 'indicators':
        return <IndicatorsAnalysis />;
      case 'ioc_explorer':
        return <IocExplorer />;
      case 'relationships':
        return <RelationshipAnalysis />;
      case 'compare':
        return <CompareAnalysis />;
      case 'timeline':
        return <TimelineExplorer />;
      case 'domains':
        return <DomainAnalysis />;
      case 'attachments':
        return <AttachmentAnalysis />;
      case 'anomalies':
        return <AnomaliesAnalysis />;
      case 'threads':
        return <ThreadAnalysis />;
      case 'links':
        return <LinkAnalysis />;
      default:
        return (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground opacity-50 p-8 text-center h-full">
            <Activity className="w-16 h-16 mb-4 opacity-20" />
            <h2 className="text-xl font-bold tracking-widest uppercase mb-2">UNDER_CONSTRUCTION</h2>
            <p className="text-sm font-mono max-w-md">
              The {String(analysisTab).toUpperCase()} analysis engine is currently being built. Check back soon.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-background min-w-0">
      <div className="flex-1 overflow-auto min-h-0 bg-background/50">
        {renderContent()}
      </div>
    </div>
  );
}
