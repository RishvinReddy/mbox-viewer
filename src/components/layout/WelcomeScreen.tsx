import { Database, ArrowLeft, FolderOpen } from 'lucide-react';
import { Button } from '../ui/button';
import Link from 'next/link';
import { useRef } from 'react';
import { parserManager } from '@/lib/parser/parserManager';
import { useRouter } from 'next/navigation';

export function WelcomeScreen() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await parserManager.startParsing(file);
    }
  };

  return (
    <div className="flex-1 w-full h-full flex flex-col items-center justify-center bg-background/50 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px]" />
      
      <div className="relative z-10 flex flex-col items-center max-w-md text-center">
        <div className="w-16 h-16 rounded-2xl bg-muted/20 border border-border/50 flex items-center justify-center mb-6 shadow-2xl">
          <Database className="w-8 h-8 text-primary opacity-80" />
        </div>
        
        <h2 className="text-2xl font-bold tracking-tight mb-2">No Mailbox Open</h2>
        <p className="text-muted-foreground text-sm mb-8 leading-relaxed font-mono">
          Open an MBOX archive to begin exploring and analyzing your email data.
        </p>

        <div className="flex flex-col gap-3 w-full">
          <input 
            type="file" 
            accept=".mbox" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileChange}
          />
          <Button 
            className="w-full gap-2 font-mono uppercase tracking-widest text-xs h-12"
            onClick={() => fileInputRef.current?.click()}
          >
            <FolderOpen className="w-4 h-4" />
            Choose MBOX File
          </Button>
          
          <Button 
            variant="outline" 
            className="w-full gap-2 font-mono uppercase tracking-widest text-xs h-12 border-border/50 hover:bg-muted/20 text-muted-foreground"
            onClick={() => router.push('/')}
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
