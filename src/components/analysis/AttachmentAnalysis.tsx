import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { Paperclip, FileImage, FileText, FileCode, FileArchive, AlertTriangle, Hash, File as FileIcon } from 'lucide-react';
import type { Attachment } from '@/types';

const SUSPICIOUS_EXTENSIONS = ['.exe', '.sh', '.bat', '.cmd', '.vbs', '.js', '.scr', '.ps1'];

export function AttachmentAnalysis() {
  const attachments = useLiveQuery(() => db.attachments.toArray(), []) || [];
  const [filter, setFilter] = useState<'ALL' | 'DOCS' | 'IMAGES' | 'ARCHIVES' | 'SUSPICIOUS'>('ALL');

  const { stats, filteredAttachments } = useMemo(() => {
    let totalSize = 0;
    let suspiciousCount = 0;
    const typeCount = new Map<string, number>();

    const enriched = attachments.map(att => {
      const ext = att.filename ? ('.' + att.filename.split('.').pop()?.toLowerCase() || '') : '';
      const isSuspicious = SUSPICIOUS_EXTENSIONS.includes(ext);
      
      if (att.size) totalSize += att.size;
      if (isSuspicious) suspiciousCount++;

      let category = 'OTHER';
      if (ext.match(/\.(pdf|doc|docx|txt|rtf|csv)$/)) category = 'DOCS';
      else if (ext.match(/\.(jpg|jpeg|png|gif|svg|webp)$/)) category = 'IMAGES';
      else if (ext.match(/\.(zip|rar|7z|tar|gz)$/)) category = 'ARCHIVES';
      else if (isSuspicious) category = 'SUSPICIOUS';

      typeCount.set(category, (typeCount.get(category) || 0) + 1);

      return { ...att, ext, isSuspicious, category };
    });

    const filtered = enriched.filter(att => filter === 'ALL' || att.category === filter || (filter === 'SUSPICIOUS' && att.isSuspicious))
      .sort((a, b) => (b.size || 0) - (a.size || 0));

    return { 
      stats: { totalSize, suspiciousCount, typeCount, total: attachments.length },
      filteredAttachments: filtered
    };
  }, [attachments, filter]);

  const formatBytes = (bytes?: number) => {
    if (!bytes) return 'Unknown';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getIcon = (category: string) => {
    switch (category) {
      case 'DOCS': return <FileText className="w-4 h-4 text-blue-500" />;
      case 'IMAGES': return <FileImage className="w-4 h-4 text-purple-500" />;
      case 'ARCHIVES': return <FileArchive className="w-4 h-4 text-amber-500" />;
      case 'SUSPICIOUS': return <FileCode className="w-4 h-4 text-red-500" />;
      default: return <FileIcon className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 font-mono">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-widest uppercase text-foreground">ATTACHMENT_ANALYSIS</h1>
          <p className="text-xs text-muted-foreground uppercase mt-1 tracking-wider">
            {stats.total} Attachments • {formatBytes(stats.totalSize)} Total Vol
          </p>
        </div>
        
        <div className="flex gap-2">
          {['ALL', 'DOCS', 'IMAGES', 'ARCHIVES', 'SUSPICIOUS'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-3 py-1 text-xs tracking-widest uppercase border rounded transition-colors flex items-center gap-2 ${
                filter === f 
                  ? 'bg-primary/20 text-primary border-primary/50' 
                  : 'bg-transparent border-border/40 text-muted-foreground hover:bg-muted/20'
              }`}
            >
              {f === 'SUSPICIOUS' && stats.suspiciousCount > 0 && <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />}
              {f}
              <span className="opacity-50 ml-1">
                ({f === 'ALL' ? stats.total : f === 'SUSPICIOUS' ? stats.suspiciousCount : (stats.typeCount.get(f) || 0)})
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="bg-card border border-border/50 rounded-lg overflow-hidden shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/20 border-b border-border/40 tracking-wider">
            <tr>
              <th className="px-6 py-3 w-12"></th>
              <th className="px-6 py-3">Filename</th>
              <th className="px-6 py-3 w-24 text-right">Size</th>
              <th className="px-6 py-3 w-32">Type</th>
              <th className="px-6 py-3 w-[280px]">SHA-256</th>
            </tr>
          </thead>
          <tbody>
            {filteredAttachments.slice(0, 100).map((att, idx) => (
              <tr key={att.id} className="border-b border-border/10 hover:bg-muted/5 transition-colors group">
                <td className="px-6 py-3 text-center">
                  {getIcon(att.category)}
                </td>
                <td className="px-6 py-3">
                  <div className="flex items-center gap-2">
                    <span className={`font-mono truncate max-w-[300px] ${att.isSuspicious ? 'text-red-400 font-bold' : 'text-foreground'}`} title={att.filename}>
                      {att.filename || 'Unnamed Attachment'}
                    </span>
                    {att.isSuspicious && (
                       <span title="Suspicious Extension">
                         <AlertTriangle className="w-3.5 h-3.5 text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                       </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-3 text-right text-muted-foreground whitespace-nowrap">
                  {formatBytes(att.size)}
                </td>
                <td className="px-6 py-3 text-muted-foreground truncate max-w-[120px]" title={att.mimeType}>
                  {att.mimeType || 'Unknown'}
                </td>
                <td className="px-6 py-3 text-muted-foreground/70 text-[10px] truncate max-w-[280px]">
                  {att.sha256 ? (
                    <div className="flex items-center gap-2 group/hash cursor-pointer hover:text-foreground transition-colors" title="Copy Hash">
                      <Hash className="w-3 h-3 opacity-50" />
                      {att.sha256}
                    </div>
                  ) : (
                    <span className="italic opacity-50">Not calculated</span>
                  )}
                </td>
              </tr>
            ))}
            
            {filteredAttachments.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground opacity-50 italic">
                  No attachments match the selected filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        
        {filteredAttachments.length > 100 && (
          <div className="px-6 py-3 text-xs text-center text-muted-foreground bg-muted/10 border-t border-border/20">
            Showing top 100 of {filteredAttachments.length} attachments (sorted by size).
          </div>
        )}
      </div>
    </div>
  );
}
