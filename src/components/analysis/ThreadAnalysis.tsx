import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useMailVaultStore } from '@/store';
import { MessagesSquare, ExternalLink, CornerDownRight, AlertTriangle, Calendar } from 'lucide-react';
import type { ThreadMessage, Email } from '@/types';

export function ThreadAnalysis() {
  const { activeCaseId, setSelectedEmailId, setViewMode } = useMailVaultStore();
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);

  // We find threads associated with the current case's mailboxes
  const activeCase = useLiveQuery(() => activeCaseId ? db.cases.get(activeCaseId) : undefined, [activeCaseId]);
  const caseMailboxes = useLiveQuery(() => activeCaseId ? db.caseMailboxes.where('caseId').equals(activeCaseId).toArray() : [], [activeCaseId]);
  
  const threads = useLiveQuery(() => {
    if (!caseMailboxes || caseMailboxes.length === 0) return [];
    return db.threads.where('mailboxId').anyOf(caseMailboxes.map(cm => cm.mailboxId)).toArray();
  }, [caseMailboxes]);

  const threadMessages = useLiveQuery(() => {
    if (!selectedThreadId) return [];
    return db.threadMessages.where('threadId').equals(selectedThreadId).toArray();
  }, [selectedThreadId]);

  const emails = useLiveQuery(() => {
    if (!threadMessages || threadMessages.length === 0) return [];
    return db.emails.where('id').anyOf(threadMessages.map(tm => tm.emailId)).toArray();
  }, [threadMessages]);

  const handleEmailClick = (emailId: string) => {
    setSelectedEmailId(emailId);
    setViewMode('inbox');
  };

  if (!activeCaseId) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground font-mono p-8 text-center">
        Please start or select an investigation case to view reconstructed threads.
      </div>
    );
  }

  // Build the hierarchical tree
  const rootMessages: (ThreadMessage & { email?: Email, children: any[] })[] = [];
  const messageMap = new Map<string, any>();

  if (threadMessages && emails) {
    // Initialize map
    for (const tm of threadMessages) {
      messageMap.set(tm.emailId, { ...tm, email: emails.find(e => e.id === tm.emailId), children: [] });
    }

    // Build tree
    for (const tm of threadMessages) {
      const node = messageMap.get(tm.emailId);
      if (tm.parentEmailId && messageMap.has(tm.parentEmailId)) {
        messageMap.get(tm.parentEmailId).children.push(node);
      } else {
        rootMessages.push(node);
      }
    }
    
    // Sort children by sequence
    const sortChildren = (nodes: any[]) => {
      nodes.sort((a, b) => a.sequence - b.sequence);
      for (const n of nodes) {
        if (n.children.length > 0) sortChildren(n.children);
      }
    };
    sortChildren(rootMessages);
  }

  const renderMessageNode = (node: any, depth = 0) => {
    return (
      <div key={node.id} className="relative">
        <div 
          className="flex items-start gap-3 p-3 border border-border/50 bg-card rounded-lg shadow-sm hover:border-primary/50 transition-colors cursor-pointer mb-3"
          style={{ marginLeft: `${depth * 24}px` }}
          onClick={() => handleEmailClick(node.emailId)}
        >
          {depth > 0 && <CornerDownRight className="w-4 h-4 text-muted-foreground mt-1 shrink-0" />}
          
          <div className="flex-1 min-w-0">
            {node.email ? (
              <>
                <div className="flex justify-between items-start mb-1">
                  <div className="font-bold text-primary truncate max-w-lg" title={node.email.subject || 'No Subject'}>
                    {node.email.subject || 'No Subject'}
                  </div>
                  <div className="text-xs text-muted-foreground whitespace-nowrap">
                    {node.email.date ? new Date(node.email.date).toLocaleString() : 'Unknown Date'}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground truncate">
                  <span className="opacity-70">From:</span> {node.email.from?.address || 'Unknown'}
                </div>
                <div className="text-[10px] text-muted-foreground/70 uppercase tracking-widest mt-2 flex items-center gap-1">
                  Sequence: {node.sequence} <span className="mx-1">•</span> Depth: {node.depth} <ExternalLink className="w-3 h-3 ml-2" />
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 text-destructive py-2">
                <AlertTriangle className="w-4 h-4" />
                <span className="font-bold text-sm">Referenced message not present in this archive</span>
                <span className="text-xs opacity-70 ml-2">(Message-ID: {node.emailId})</span>
              </div>
            )}
          </div>
        </div>
        {node.children.map((child: any) => renderMessageNode(child, depth + 1))}
      </div>
    );
  };

  const threadsList = (threads || []).sort((a, b) => b.messageCount - a.messageCount);

  return (
    <div className="flex-1 flex flex-col h-full bg-background font-mono overflow-hidden">
      <div className="p-6 border-b border-border/40 shrink-0 flex justify-between items-end bg-sidebar/30">
        <div>
          <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground flex items-center gap-3">
            <MessagesSquare className="w-6 h-6 text-primary" />
            Thread Reconstruction
          </h1>
          <p className="text-xs text-muted-foreground uppercase mt-2 tracking-wider">
            {threadsList.length} Extracted Conversation Threads
          </p>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Thread List Sidebar */}
        <div className="w-80 border-r border-border/40 overflow-auto bg-sidebar/10 flex flex-col">
          <div className="p-4 border-b border-border/20 text-xs font-bold uppercase tracking-widest text-muted-foreground sticky top-0 bg-sidebar/90 backdrop-blur z-10">
            Conversations
          </div>
          {threadsList.map(thread => (
            <button
              key={thread.id}
              onClick={() => setSelectedThreadId(thread.id)}
              className={`p-4 text-left border-b border-border/20 hover:bg-muted/20 transition-colors ${
                selectedThreadId === thread.id ? 'bg-primary/10 border-l-2 border-l-primary' : 'border-l-2 border-l-transparent'
              }`}
            >
              <div className="font-bold text-sm text-foreground truncate mb-1" title={thread.subject || 'No Subject'}>
                {thread.subject || 'No Subject'}
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="bg-muted/50 px-2 py-0.5 rounded uppercase tracking-widest">{thread.messageCount} Msgs</span>
                {thread.lastMessageAt && (
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(thread.lastMessageAt).toLocaleDateString()}</span>
                )}
              </div>
            </button>
          ))}
          {threadsList.length === 0 && (
            <div className="p-8 text-center text-muted-foreground opacity-50 text-xs">
              No threads constructed yet. Run analysis.
            </div>
          )}
        </div>

        {/* Thread Hierarchy View */}
        <div className="flex-1 overflow-auto p-6 bg-muted/5">
          {selectedThreadId ? (
            <div className="max-w-4xl mx-auto">
              {rootMessages.length > 0 ? (
                rootMessages.map(root => renderMessageNode(root))
              ) : (
                <div className="text-center p-12 text-muted-foreground opacity-50 italic">
                  Thread messages are loading or unavailable.
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground opacity-50 italic">
              Select a thread from the list to view the conversation hierarchy.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
