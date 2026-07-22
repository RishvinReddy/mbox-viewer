import { create } from 'zustand';

export type ViewMode = 'inbox' | 'evidence' | 'attachments' | 'analysis' | 'timeline' | 'manifest' | 'about';
export type AnalysisTab = 'overview' | 'communication' | 'timeline' | 'relationships' | 'domains' | 'attachments' | 'authentication' | 'anomalies' | 'indicators' | 'threads' | 'links' | 'compare';

interface MailVaultState {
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
}

export const useMailVaultStore = create<MailVaultState>((set) => ({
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
}));
