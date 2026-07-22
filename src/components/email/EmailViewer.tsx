import { useState, useMemo } from 'react';
import { useMailVaultStore } from '@/store';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import type { Email } from '@/types';
import { EmailIdentityHeader } from './EmailIdentityHeader';
import { EmailActions } from './EmailActions';
import { ViewerTabs } from './ViewerTabs';
import { MessageTab } from './MessageTab';
import { DetailsTab } from './DetailsTab';
import { HeadersTab } from './HeadersTab';
import { SourceTab } from './SourceTab';

export function EmailViewer() {
  const { selectedEmailId } = useMailVaultStore();
  const [activeTab, setActiveTab] = useState<'message' | 'details' | 'headers' | 'source'>('message');

  const email = useLiveQuery(
    () => (selectedEmailId ? db.emails.get(selectedEmailId) : undefined),
    [selectedEmailId]
  ) as Email | undefined;

  const displayRecipient = useMemo(() => {
    if (!email) return 'Unknown';
    if (email.deliveredTo && email.deliveredTo.length > 0) return email.deliveredTo[0];
    if (email.xOriginalTo && email.xOriginalTo.length > 0) return email.xOriginalTo[0];
    if (email.envelopeTo && email.envelopeTo.length > 0) return email.envelopeTo[0];
    if (email.to && email.to.length > 0) return email.to[0].address;
    return 'Unknown';
  }, [email]);

  if (!email) {
    return (
      <div className="flex-1 bg-[#0a0a0a] rounded-xl border border-border/40 flex items-center justify-center p-8 m-4 shadow-sm">
        <div className="flex flex-col items-center gap-3 text-muted-foreground/60 max-w-sm text-center">
          <div className="w-16 h-16 rounded-full bg-muted/20 border border-border/30 flex items-center justify-center mb-2">
            <svg className="w-8 h-8 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm font-medium">No Record Selected</p>
          <p className="text-xs opacity-80 leading-relaxed">Select a record from the timeline index to inspect its contents and metadata.</p>
        </div>
      </div>
    );
  }

  const handleExportEml = () => {
    let eml = '';
    if (email.mboxEnvelope?.raw) {
      eml += email.mboxEnvelope.raw + '\r\n';
    }
    if (email.headers) {
      for (const h of email.headers) {
        eml += `${h.key}: ${h.value}\r\n`;
      }
    }
    eml += '\r\n';
    if (email.text) {
      eml += email.text;
    } else if (email.html) {
      eml += email.html;
    }
    
    const blob = new Blob([eml], { type: 'message/rfc822' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `email_${email.id.substring(0, 8)}.eml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleTagEvidence = async () => {
    const { activeCaseId } = useMailVaultStore.getState();
    if (!activeCaseId || !email) {
      alert('Please start or select an active case first to tag evidence.');
      return;
    }

    const existing = await db.evidence
      .where('caseId')
      .equals(activeCaseId)
      .and(e => e.itemId === email.id)
      .first();
    
    if (!existing) {
      await db.evidence.put({
        id: crypto.randomUUID(),
        caseId: activeCaseId,
        type: 'email',
        itemId: email.id,
        taggedAt: new Date(),
        notes: ''
      });
      alert('Email successfully added to Case Evidence.');
    } else {
      alert('This email is already tagged as Case Evidence.');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0a0a0a] rounded-xl border border-border/40 m-4 shadow-sm overflow-hidden relative">
      {/* Decorative top gradient */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/40 via-primary/20 to-transparent"></div>
      
      <div className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar relative">
        <EmailActions 
          email={email}
          onTagEvidence={handleTagEvidence}
          onAddFinding={() => {}}
          onFindRelated={() => {}}
          onInspectSource={() => setActiveTab('source')}
          onPrint={handlePrint}
          onExportRaw={handleExportEml}
        />

        <EmailIdentityHeader 
          email={email} 
          displayRecipient={displayRecipient} 
        />

        <ViewerTabs activeTab={activeTab} onChange={setActiveTab} />

        <div className="pb-12">
          {activeTab === 'message' && <MessageTab email={email} />}
          {activeTab === 'details' && <DetailsTab email={email} />}
          {activeTab === 'headers' && <HeadersTab email={email} />}
          {activeTab === 'source' && <SourceTab email={email} />}
        </div>
      </div>
    </div>
  );
}
