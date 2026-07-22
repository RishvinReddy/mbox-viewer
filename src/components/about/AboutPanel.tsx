import { Info, Code2, Globe, Shield, Code, User, Database } from 'lucide-react';

export function AboutPanel() {
  return (
    <div className="flex-1 w-full h-full overflow-y-auto bg-background p-12 flex justify-center text-foreground font-mono">
      <div className="max-w-2xl w-full space-y-12 animate-in fade-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-xl mb-6">
            <Database className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl font-black font-sans tracking-tighter">MBOX Viewer</h1>
          <div className="text-sm text-muted-foreground uppercase tracking-widest font-bold">
            MBOX Viewer • Developed by <a href="https://rishvinreddy.vercel.app" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Rishvin Reddy</a>
          </div>
        </div>

        {/* Info Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#121212] border border-border/40 p-6 rounded-xl flex flex-col gap-3">
            <Shield className="w-6 h-6 text-primary mb-2" />
            <h3 className="font-bold text-lg font-sans">Privacy First</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              This application processes massive email archives entirely in your local browser using Web Workers and IndexedDB. Your emails never leave your device.
            </p>
          </div>
          
          <div className="bg-[#121212] border border-border/40 p-6 rounded-xl flex flex-col gap-3">
            <Code className="w-6 h-6 text-primary mb-2" />
            <h3 className="font-bold text-lg font-sans">Open Source</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              MBOX Viewer is built using modern web technologies like Next.js, React, Tailwind CSS, and Dexie.js for high-performance forensic analysis.
            </p>
          </div>
        </div>

        {/* Developer Credit Section */}
        <div className="bg-primary/5 border border-primary/20 p-8 rounded-xl text-center space-y-6">
          <div className="w-16 h-16 mx-auto bg-background rounded-full flex items-center justify-center border border-border/50">
            <User className="w-8 h-8 text-muted-foreground" />
          </div>
          <div>
            <h2 className="text-xl font-bold mb-2">Created by Rishvin Reddy</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              A passionate developer building secure, privacy-first web applications and forensic tools.
            </p>
          </div>
          <div className="flex justify-center gap-4">
            <a 
              href="https://rishvinreddy.vercel.app" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-background border border-border/50 px-4 py-2 rounded-full text-xs uppercase tracking-widest font-bold hover:bg-muted/50 hover:border-primary/50 transition-colors"
            >
              <Globe className="w-4 h-4" /> Portfolio
            </a>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 bg-background border border-border/50 px-4 py-2 rounded-full text-xs uppercase tracking-widest font-bold hover:bg-muted/50 hover:border-primary/50 transition-colors"
            >
              <Code2 className="w-4 h-4" /> GitHub
            </a>
          </div>
        </div>

        {/* Version Info */}
        <div className="text-center text-xs text-muted-foreground opacity-50 space-y-2">
          <p>Version 2.0 (Build 2026.07)</p>
          <p>MIT License</p>
        </div>

      </div>
    </div>
  );
}
