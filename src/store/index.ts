import { create } from 'zustand';

export type ViewMode = 'inbox' | 'cases' | 'evidence' | 'attachments' | 'analysis' | 'timeline' | 'manifest' | 'report' | 'about';
export type AnalysisTab = 'overview' | 'communication' | 'timeline' | 'relationships' | 'domains' | 'attachments' | 'authentication' | 'anomalies' | 'indicators' | 'threads' | 'links' | 'compare' | 'ioc_explorer';

interface MailVaultState {
  appMode: 'reader' | 'investigation';
  setAppMode: (mode: 'reader' | 'investigation') => void;

  activeCaseId: string | null;
  setActiveCaseId: (id: string | null) => void;

  selectedEmailId: string | null;
  setSelectedEmailId: (id: string | null) => void;
  
  isParsing: boolean;
  parsingProgress: {
    totalBytes: number;
    processedBytes: number;
    parsedEmails: number;
  };
  setParsing: (isParsing: boolean) => void;
  updateProgress: (progress: Partial<MailVaultState['parsingProgress']>) => void;
  
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;

  analysisTab: AnalysisTab;
  setAnalysisTab: (tab: AnalysisTab) => void;

  benchmarkMode: boolean;
  setBenchmarkMode: (enabled: boolean) => void;

  isSettingsModalOpen: boolean;
  setSettingsModalOpen: (open: boolean) => void;
}

const initialBenchmarkMode = typeof window !== 'undefined' 
  ? localStorage.getItem('mbox_benchmark_mode') === 'true'
  : false;

export const useMailVaultStore = create<MailVaultState>((set) => ({
  appMode: 'reader',
  setAppMode: (mode) => set({ appMode: mode }),

  activeCaseId: null,
  setActiveCaseId: (id) => set({ activeCaseId: id }),

  selectedEmailId: null,
  setSelectedEmailId: (id) => set({ selectedEmailId: id }),
  
  isParsing: false,
  parsingProgress: {
    totalBytes: 0,
    processedBytes: 0,
    parsedEmails: 0,
  },
  setParsing: (isParsing) => set({ isParsing }),
  updateProgress: (progress) => 
    set((state) => ({
      parsingProgress: { ...state.parsingProgress, ...progress }
    })),
    
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),

  viewMode: 'inbox',
  setViewMode: (mode) => set({ viewMode: mode, searchQuery: '' }), // Clearing search when switching modes makes sense

  analysisTab: 'overview',
  setAnalysisTab: (tab) => set({ analysisTab: tab }),

  benchmarkMode: initialBenchmarkMode,
  setBenchmarkMode: (enabled) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mbox_benchmark_mode', String(enabled));
    }
    set({ benchmarkMode: enabled });
  },

  isSettingsModalOpen: false,
  setSettingsModalOpen: (open) => set({ isSettingsModalOpen: open }),
}));
