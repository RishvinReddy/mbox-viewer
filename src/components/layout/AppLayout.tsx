"use client";

import { useMailVaultStore } from '@/store';
import { Sidebar } from './Sidebar';
import { EmailList } from '../email/EmailList';
import { EmailViewer } from '../email/EmailViewer';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '../ui/resizable';
import { WelcomeScreen } from './WelcomeScreen';
import { AnalysisWorkspace } from '../analysis/AnalysisWorkspace';
import { TimelineExplorer } from '../timeline/TimelineExplorer';
import { EvidenceManifest } from '../case/EvidenceManifest';
import { InvestigationReport } from '../case/InvestigationReport';
import { CaseDashboard } from '../case/CaseDashboard';
import { AboutPanel } from '../about/AboutPanel';
import { CommandPalette } from '../ui/CommandPalette';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Search, Paperclip, Moon } from 'lucide-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { useRef, useEffect } from 'react';

import { useRouter } from 'next/navigation';
import { Home, Settings as SettingsIcon } from 'lucide-react';
import { EvaluationSettingsModal } from '../settings/EvaluationSettingsModal';

export function AppLayout() {
  const { isParsing, parsingProgress, viewMode, isSettingsModalOpen, setSettingsModalOpen, benchmarkMode } = useMailVaultStore();
  const emailCount = useLiveQuery(() => db.emails.count(), []);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'f' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="h-screen w-full overflow-hidden bg-background text-foreground flex flex-col font-mono selection:bg-primary/30 selection:text-primary">
      <CommandPalette />
      <header className="h-14 border-b border-border/40 flex items-center px-4 bg-background sticky top-0 z-50 shrink-0">
        <div className="w-[15%] min-w-[200px] flex items-center gap-2">
          <div className="flex flex-col leading-none cursor-pointer" onClick={() => router.push('/')}>
            <span className="font-mono text-sm font-bold tracking-[0.14em] text-primary">
              &gt;_ MBOX_VIEWER
            </span>
            <span className="mt-1.5 pl-7 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
              by{" "}
              <a
                href="https://rishvinreddy.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground/70 transition-colors hover:text-primary"
                onClick={(e) => e.stopPropagation()}
              >
                Rishvin Reddy
              </a>
            </span>
          </div>
        </div>
        
        <div className="flex-1 flex justify-center px-4">
          <div className="relative w-full max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              ref={searchInputRef}
              placeholder="Query records... (Cmd+F)" 
              className="w-full pl-9 pr-10 bg-muted/20 border-border/50 h-9 rounded-full text-xs font-mono placeholder:text-muted-foreground focus-visible:ring-primary/50 transition-all"
              value={useMailVaultStore(state => state.searchQuery)}
              onChange={(e) => useMailVaultStore.getState().setSearchQuery(e.target.value)}
            />
            <Paperclip className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/70" />
          </div>
        </div>

        <div className="w-[15%] min-w-[200px] flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 bg-muted/20 border-border/50 font-mono text-xs tracking-widest uppercase relative"
            onClick={() => setSettingsModalOpen(true)}
            title="Application & Evaluation Settings"
          >
            <SettingsIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Settings</span>
            {benchmarkMode && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" title="Benchmark Mode Active" />
            )}
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="h-8 gap-2 bg-muted/20 border-border/50 font-mono text-xs tracking-widest uppercase"
            onClick={() => router.push('/')}
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </Button>
        </div>
      </header>

      {isParsing && (
        <div className="bg-primary/10 border-b border-primary/20 text-primary px-6 py-1.5 text-xs flex justify-between items-center shadow-inner font-mono shrink-0">
          <span className="flex items-center gap-2">
            <span className="animate-pulse w-2 h-2 rounded-none bg-primary"></span>
            PROCESSING_MBOX_PAYLOAD...
          </span>
          <span className="opacity-80">
            [ {parsingProgress.parsedEmails} ] RECORDS | {(parsingProgress.processedBytes / 1024 / 1024).toFixed(2)} MB / {(parsingProgress.totalBytes / 1024 / 1024).toFixed(2)} MB
          </span>
        </div>
      )}

      {emailCount === undefined || (emailCount === 0 && !isParsing) ? (
        <WelcomeScreen />
      ) : viewMode === 'analysis' ? (
        <div className="flex-1 w-full h-full grid grid-cols-[220px_minmax(0,1fr)]">
          {/* Column 1: Sidebar */}
          <div className="bg-sidebar border-r border-border/40 overflow-hidden flex flex-col">
            <Sidebar />
          </div>
          
          {/* Column 2: Analysis Workspace */}
          <div className="bg-background overflow-hidden flex flex-col min-w-0 relative">
            <AnalysisWorkspace />
          </div>
        </div>
      ) : viewMode === 'cases' ? (
        <div className="flex-1 w-full h-full grid grid-cols-[220px_minmax(0,1fr)]">
          <div className="bg-sidebar border-r border-border/40 overflow-hidden flex flex-col">
            <Sidebar />
          </div>
          <div className="bg-background overflow-hidden flex flex-col min-w-0 relative">
            <CaseDashboard />
          </div>
        </div>
      ) : viewMode === 'timeline' ? (
        <div className="flex-1 w-full h-full min-h-0 flex">
          {/* Column 1: Sidebar */}
          <div className="w-[220px] shrink-0 bg-sidebar border-r border-border/40 h-full flex flex-col">
            <Sidebar />
          </div>
          
          {/* Timeline Explorer */}
          <TimelineExplorer />
        </div>
      ) : viewMode === 'manifest' ? (
        <div className="flex-1 w-full h-full min-h-0 flex">
          {/* Column 1: Sidebar */}
          <div className="w-[220px] shrink-0 bg-sidebar border-r border-border/40 h-full flex flex-col">
            <Sidebar />
          </div>
          
          {/* Evidence Manifest */}
          <EvidenceManifest />
        </div>
      ) : viewMode === 'report' ? (
        <div className="flex-1 w-full h-full min-h-0 flex">
          {/* Column 1: Sidebar */}
          <div className="w-[220px] shrink-0 bg-sidebar border-r border-border/40 h-full flex flex-col">
            <Sidebar />
          </div>
          
          {/* Investigation Report */}
          <InvestigationReport />
        </div>
      ) : viewMode === 'about' ? (
        <div className="flex-1 w-full h-full min-h-0 flex">
          {/* Column 1: Sidebar */}
          <div className="w-[220px] shrink-0 bg-sidebar border-r border-border/40 h-full flex flex-col">
            <Sidebar />
          </div>
          
          {/* About Panel */}
          <AboutPanel />
        </div>
      ) : (
        <div className="flex-1 w-full h-full grid grid-cols-[220px_350px_minmax(0,1fr)]">
          {/* Column 1: Sidebar */}
          <div className="bg-sidebar border-r border-border/40 overflow-hidden flex flex-col">
            <Sidebar />
          </div>
          
          {/* Column 2: Records List */}
          <div className="bg-background border-r border-border/40 overflow-hidden flex flex-col">
            <EmailList />
          </div>
          
          {/* Column 3: Email Viewer */}
          <div className="bg-background overflow-hidden flex flex-col min-w-0 relative">
            <EmailViewer />
          </div>
        </div>
      )}

      <EvaluationSettingsModal 
        isOpen={isSettingsModalOpen} 
        onClose={() => setSettingsModalOpen(false)} 
      />
    </div>
  );
}
