interface ViewerTabsProps {
  activeTab: 'message' | 'details' | 'headers' | 'source';
  onChange: (tab: 'message' | 'details' | 'headers' | 'source') => void;
}

export function ViewerTabs({ activeTab, onChange }: ViewerTabsProps) {
  const tabs = [
    { id: 'message', label: 'MESSAGE' },
    { id: 'details', label: 'DETAILS' },
    { id: 'headers', label: 'HEADERS' },
    { id: 'source', label: 'SOURCE' },
  ] as const;

  return (
    <div className="flex border-b border-border/40 mb-6">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`px-6 py-3 text-xs font-bold tracking-widest uppercase transition-colors relative ${
            activeTab === tab.id
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground/80'
          }`}
        >
          {tab.label}
          {activeTab === tab.id && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary rounded-t-full"></div>
          )}
        </button>
      ))}
    </div>
  );
}
