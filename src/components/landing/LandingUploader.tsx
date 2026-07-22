"use client";

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UploadCloud, FileWarning, CheckCircle2, ArrowRight } from 'lucide-react';
import { db } from '@/lib/db';
import { parserManager } from '@/lib/parser/parserManager';

export function LandingUploader() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isHovering, setIsHovering] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [existingStats, setExistingStats] = useState({ filename: '', count: 0, date: new Date() });

  const handleFile = async (file: File) => {
    // Basic validation
    if (!file.name.toLowerCase().endsWith('.mbox') && file.type !== 'application/mbox') {
      alert('Please select a valid .mbox file.');
      return;
    }

    const count = await db.emails.count();
    
    if (count > 0) {
      // Fetch existing metadata to show to the user
      const metadata = await db.mailboxes.toArray();
      const filename = metadata[0]?.filename || 'Existing Workspace';
      const lastUpdated = metadata[0]?.lastUpdated || new Date();
      
      setExistingStats({ filename, count, date: lastUpdated });
      setPendingFile(file);
      setShowConfirm(true);
    } else {
      await startAnalysis(file);
    }
  };

  const startAnalysis = async (file: File) => {
    setIsProcessing(true);
    
    // Simulate a brief polished transition
    setTimeout(async () => {
      await parserManager.startParsing(file);
      router.push('/viewer');
    }, 500);
  };

  const onConfirmReplacement = async () => {
    setShowConfirm(false);
    if (pendingFile) {
      await startAnalysis(pendingFile);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {!showConfirm ? (
        <div 
          className={`relative border-2 border-dashed transition-all duration-300 rounded-2xl p-12 text-center overflow-hidden ${
            isHovering 
              ? 'border-primary bg-primary/5 scale-[1.02]' 
              : 'border-border/40 bg-[#121212] hover:border-primary/50 hover:bg-muted/10'
          }`}
          onDragOver={(e) => { e.preventDefault(); setIsHovering(true); }}
          onDragLeave={() => setIsHovering(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsHovering(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
        >
          {isProcessing ? (
            <div className="flex flex-col items-center justify-center animate-in fade-in duration-300">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6 text-primary animate-pulse" />
              </div>
              <h3 className="text-xl font-bold tracking-widest text-foreground">Preparing workspace</h3>
              <p className="text-muted-foreground mt-2 font-mono text-xs">Initializing local analysis engine...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center">
              <UploadCloud className={`w-12 h-12 mb-4 transition-colors ${isHovering ? 'text-primary' : 'text-muted-foreground'}`} />
              <h3 className="text-2xl font-bold tracking-tight text-foreground mb-2">Drop your MBOX here</h3>
              <p className="text-muted-foreground font-mono text-xs mb-8 uppercase tracking-wider">or click to choose an archive</p>
              
              <input 
                type="file" 
                accept=".mbox" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
              
              <button 
                onClick={() => fileInputRef.current?.click()} 
                className="bg-primary text-primary-foreground font-bold tracking-wider uppercase px-8 py-4 rounded-full text-sm hover:opacity-90 transition-all flex items-center gap-2 shadow-[0_0_30px_rgba(0,229,255,0.2)] hover:shadow-[0_0_40px_rgba(0,229,255,0.4)]"
              >
                Choose MBOX File
                <ArrowRight className="w-4 h-4" />
              </button>
              
              <div className="mt-8 flex gap-4 text-[10px] uppercase font-mono tracking-widest text-muted-foreground opacity-50">
                <span>.mbox</span>
                <span>•</span>
                <span>Gmail Takeout</span>
                <span>•</span>
                <span>Thunderbird</span>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-[#121212] border border-border/40 rounded-2xl p-8 text-center animate-in zoom-in-95 duration-200">
          <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <FileWarning className="w-6 h-6 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">Open New Mailbox?</h3>
          <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
            An existing mailbox is currently stored on this device. Opening another mailbox will replace the current local analysis.
          </p>
          
          <div className="bg-[#1a1a1a] border border-border/20 rounded-lg p-4 mb-8 text-left font-mono text-[11px]">
            <div className="flex justify-between mb-2">
              <span className="text-muted-foreground opacity-70">Current File:</span>
              <span className="text-foreground font-bold">{existingStats.filename}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="text-muted-foreground opacity-70">Total Records:</span>
              <span className="text-foreground">{existingStats.count.toLocaleString()} emails</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground opacity-70">Last Opened:</span>
              <span className="text-foreground">{existingStats.date.toLocaleDateString()}</span>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-4 font-mono">
            <button 
              onClick={() => { setShowConfirm(false); setPendingFile(null); }}
              className="px-6 py-2.5 rounded-full border border-border/40 text-muted-foreground hover:bg-muted/20 hover:text-foreground transition-colors uppercase tracking-widest text-xs font-bold"
            >
              Cancel
            </button>
            <button 
              onClick={onConfirmReplacement}
              className="px-6 py-2.5 rounded-full bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition-colors uppercase tracking-widest text-xs font-bold border border-red-500/30"
            >
              Replace Mailbox
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
