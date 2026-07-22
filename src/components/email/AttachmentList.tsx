import { useState, useEffect } from 'react';
import { Paperclip, Download, FileText, FileImage, FileCode, CheckCircle, Loader2 } from 'lucide-react';
import { db } from '@/lib/db';
import type { Attachment } from '@/types';

interface AttachmentListProps {
  emailId: string;
}

interface AttachmentWithHash extends Attachment {
  sha256?: string;
  isHashing?: boolean;
}

export function AttachmentList({ emailId }: AttachmentListProps) {
  const [attachments, setAttachments] = useState<AttachmentWithHash[]>([]);

  useEffect(() => {
    let mounted = true;
    
    const loadAttachments = async () => {
      const atts = await db.attachments.where('emailId').equals(emailId).toArray();
      if (!mounted) return;
      
      // Initial load, some might not have hashes
      setAttachments(atts.map(a => ({ ...a, isHashing: !a.sha256 })));
      
      // Hash in background for any that are missing
      for (const att of atts) {
        if (!att.sha256 && att.content) {
          try {
            const buffer = await att.content.arrayBuffer();
            const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
            
            // Persist to DB
            await db.attachments.update(att.id, { sha256: hashHex });
            
            // Update UI
            if (mounted) {
              setAttachments(prev => prev.map(p => p.id === att.id ? { ...p, sha256: hashHex, isHashing: false } : p));
            }
          } catch (err) {
            console.error("Failed to hash attachment", err);
            if (mounted) {
               setAttachments(prev => prev.map(p => p.id === att.id ? { ...p, isHashing: false } : p));
            }
          }
        }
      }
    };
    
    loadAttachments();
    
    return () => {
      mounted = false;
    };
  }, [emailId]);

  const handleDownload = (att: Attachment) => {
    if (!att.content) return;
    const url = URL.createObjectURL(att.content);
    const a = document.createElement('a');
    a.href = url;
    a.download = att.filename || 'attachment';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getIcon = (mime: string) => {
    if (mime.startsWith('image/')) return <FileImage className="w-8 h-8 text-primary/70" />;
    if (mime.includes('pdf')) return <FileText className="w-8 h-8 text-primary/70" />;
    if (mime.includes('text') || mime.includes('json') || mime.includes('xml')) return <FileCode className="w-8 h-8 text-primary/70" />;
    return <Paperclip className="w-8 h-8 text-primary/70" />;
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (attachments.length === 0) return null;

  return (
    <div className="mt-8 border-t border-border/40 pt-6">
      <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-muted-foreground uppercase mb-4">
        <Paperclip className="w-4 h-4" />
        ATTACHMENTS · {attachments.length}
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {attachments.map(att => (
          <div key={att.id} className="bg-muted/10 border border-border/30 rounded-lg p-4 flex flex-col gap-3 group hover:border-primary/30 transition-colors">
            <div className="flex items-start gap-3">
              <div className="shrink-0 p-2 bg-muted/20 rounded">
                {getIcon(att.mimeType || '')}
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="font-semibold text-sm truncate text-foreground/90" title={att.filename}>
                  {att.filename}
                </span>
                <span className="text-xs text-muted-foreground truncate">
                  {att.mimeType || 'unknown'} • {formatSize(att.size)}
                </span>
              </div>
            </div>
            
            <div className="mt-1 flex flex-col gap-2">
              <div className="text-[10px] font-mono flex items-center justify-between bg-muted/20 px-2 py-1.5 rounded border border-border/20">
                <span className="text-muted-foreground/70 uppercase">SHA-256</span>
                {att.isHashing ? (
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Calculating...
                  </span>
                ) : att.sha256 ? (
                  <span className="flex items-center gap-1 text-primary/80 truncate ml-2" title={att.sha256}>
                    <CheckCircle className="w-3 h-3 text-green-500 shrink-0" />
                    <span className="truncate max-w-[120px]">{att.sha256}</span>
                  </span>
                ) : (
                  <span className="text-muted-foreground">Unavailable</span>
                )}
              </div>
              
              <button 
                onClick={() => handleDownload(att)}
                className="w-full flex items-center justify-center gap-2 py-1.5 text-xs font-semibold text-primary/90 bg-primary/5 hover:bg-primary/10 rounded transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
