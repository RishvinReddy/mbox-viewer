import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useMemo, useState } from 'react';
import { format, getYear, getMonth, getDate } from 'date-fns';
import { ChevronRight, ChevronDown, Mail, Search, Clock } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import { useMailVaultStore } from '@/store';

// Helper type for the nested tree structure
type TimelineNode = {
  label: string;
  count: number;
  emails: any[]; // The emails at this leaf/level
  children: Map<string, TimelineNode>;
};

export function TimelineExplorer() {
  const emails = useLiveQuery(() => db.emails.orderBy('date').reverse().toArray(), []) || [];
  const setSelectedEmailId = useMailVaultStore((state) => state.setSelectedEmailId);
  const setViewMode = useMailVaultStore((state) => state.setViewMode);

  // Group emails into Year -> Month -> Day
  const tree = useMemo(() => {
    const root = new Map<string, TimelineNode>();

    emails.forEach(email => {
      if (!email.date) return;
      const d = new Date(email.date);
      const year = getYear(d).toString();
      const month = format(d, 'MMMM'); // e.g., "January"
      const day = format(d, 'do'); // e.g., "1st", "2nd"

      // Level 1: Year
      if (!root.has(year)) {
        root.set(year, { label: year, count: 0, emails: [], children: new Map() });
      }
      const yearNode = root.get(year)!;
      yearNode.count++;

      // Level 2: Month
      if (!yearNode.children.has(month)) {
        yearNode.children.set(month, { label: month, count: 0, emails: [], children: new Map() });
      }
      const monthNode = yearNode.children.get(month)!;
      monthNode.count++;

      // Level 3: Day
      if (!monthNode.children.has(day)) {
        monthNode.children.set(day, { label: day, count: 0, emails: [], children: new Map() });
      }
      const dayNode = monthNode.children.get(day)!;
      dayNode.count++;
      dayNode.emails.push(email);
    });

    return root;
  }, [emails]);

  if (emails.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground font-mono">
        Loading timeline...
      </div>
    );
  }

  return (
    <div className="flex-1 bg-background font-mono overflow-hidden flex flex-col relative z-0">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>
      
      <div className="p-8 pb-4 border-b border-border/40 shrink-0">
        <div className="flex items-center gap-4">
          <Clock className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold tracking-widest text-foreground font-sans">TIMELINE EXPLORER</h1>
            <p className="text-muted-foreground text-xs uppercase tracking-wider mt-1">Chronological Forensic Analysis</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1 custom-scrollbar">
        <div className="p-8 max-w-4xl mx-auto">
          <div className="flex flex-col gap-2">
            {Array.from(tree.keys()).sort().reverse().map(year => (
              <TreeNode 
                key={year} 
                node={tree.get(year)!} 
                level={0} 
                onSelectEmail={(id) => {
                  setSelectedEmailId(id);
                  setViewMode('inbox'); // Switch to inbox view to see the email
                }} 
              />
            ))}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

function TreeNode({ node, level, onSelectEmail }: { node: TimelineNode, level: number, onSelectEmail: (id: string) => void }) {
  const [expanded, setExpanded] = useState(level === 0); // Auto-expand years

  const hasChildren = node.children.size > 0;
  const hasEmails = node.emails.length > 0;

  return (
    <div className="flex flex-col">
      <button 
        onClick={() => setExpanded(!expanded)}
        className={`flex items-center gap-3 py-3 px-4 rounded-lg transition-colors hover:bg-muted/10 ${level === 0 ? 'bg-[#121212] border border-border/40 mt-4 shadow-sm' : ''}`}
        style={{ marginLeft: level > 0 ? `${level * 20}px` : '0' }}
      >
        <div className="w-4 h-4 shrink-0 flex items-center justify-center text-muted-foreground">
          {hasChildren ? (expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />) : <div className="w-1.5 h-1.5 rounded-full bg-border" />}
        </div>
        
        <span className={`font-bold ${level === 0 ? 'text-lg text-primary' : 'text-sm text-foreground/80'}`}>
          {node.label}
        </span>
        
        <div className="ml-auto flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground bg-muted/20 px-2 py-0.5 rounded-full">
            {node.count} records
          </span>
        </div>
      </button>

      {expanded && hasChildren && (
        <div className="flex flex-col gap-1 mt-1 border-l border-border/20 ml-6">
          {/* Render Months/Days */}
          {Array.from(node.children.entries()).map(([key, childNode]) => (
            <TreeNode key={key} node={childNode} level={level + 1} onSelectEmail={onSelectEmail} />
          ))}
        </div>
      )}

      {expanded && !hasChildren && hasEmails && (
        <div className="flex flex-col gap-1 mt-2 border-l border-border/20 ml-6 pl-4 mb-4">
          {node.emails.map(email => (
            <button 
              key={email.id}
              onClick={() => onSelectEmail(email.id)}
              className="flex flex-col gap-1.5 text-left p-3 rounded bg-muted/5 border border-border/20 hover:bg-muted/10 hover:border-primary/30 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-foreground/90 group-hover:text-primary transition-colors line-clamp-1">
                  {email.subject || '(No Subject)'}
                </span>
                <span className="text-[9px] text-muted-foreground shrink-0 ml-4">
                  {format(new Date(email.date), 'h:mm a')}
                </span>
              </div>
              <span className="text-[10px] text-muted-foreground line-clamp-1">
                From: {email.from?.address || 'Unknown'}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
