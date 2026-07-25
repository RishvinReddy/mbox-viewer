import { LandingUploader } from '@/components/landing/LandingUploader';
import { ShieldCheck, Search, Database, Clock, Lock, ArrowRight, LayoutDashboard, Binary, Activity, Code, Mail, Paperclip } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "MBOX Viewer",
  applicationCategory: "SecurityApplication",
  operatingSystem: "Web Browser",
  url: "https://mbox-viewer-rishvinreddy.vercel.app",
  description:
    "A privacy-first browser-based MBOX email archive viewer and digital forensics analysis platform.",
  author: {
    "@type": "Person",
    name: "Rishvin Reddy",
    url: "https://rishvinreddy.vercel.app",
  },
  creator: {
    "@type": "Person",
    name: "Rishvin Reddy",
    url: "https://rishvinreddy.vercel.app",
  },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function LandingPage() {
  return (
    <div className="h-screen bg-[#09090b] text-foreground font-sans selection:bg-primary/30 selection:text-primary overflow-x-hidden overflow-y-auto">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {/* 01. Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#09090b]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex flex-col leading-none">
            <span className="font-mono text-sm font-bold tracking-[0.14em] text-primary">
              &gt;_ MBOX_VIEWER
            </span>
            <span className="mt-1.5 pl-7 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
              by{" "}
              <a
                href="https://rishvinreddy.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground/70 transition-colors hover:text-primary"
              >
                Rishvin Reddy
              </a>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#forensics" className="hover:text-foreground transition-colors">Forensics</a>
            <Link href="/benchmarks" className="hover:text-foreground transition-colors text-indigo-400 font-semibold">Benchmarks</Link>
            <a href="#privacy" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="https://github.com/RishvinReddy/mbox-viewer" target="_blank" rel="noreferrer" className="hover:text-foreground transition-colors">GitHub</a>
          </div>
          <a href="#upload" className="text-xs font-mono font-bold tracking-widest uppercase bg-primary/10 text-primary border border-primary/20 px-4 py-2 rounded-full hover:bg-primary/20 transition-colors">
            Open MBOX
          </a>
        </div>
      </nav>

      {/* 02. Hero Section */}
      <main className="pt-32 pb-20 relative">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/20 blur-[120px] rounded-full pointer-events-none -z-10" />
        
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary font-mono text-[10px] uppercase tracking-widest mb-8">
            <ShieldCheck className="w-3.5 h-3.5" /> Local-first Email Forensics
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6 leading-tight max-w-4xl mx-auto">
            Explore your email archives. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Investigate what matters.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
            Open massive MBOX archives directly in your browser. Search conversations, inspect headers, reconstruct timelines, and investigate evidence <strong className="text-foreground font-medium">without uploading your mailbox.</strong>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
            <a href="#upload" className="bg-primary text-primary-foreground px-8 py-4 rounded-full font-bold tracking-wide flex items-center gap-2 hover:opacity-90 transition-opacity shadow-[0_0_30px_rgba(0,229,255,0.2)]">
              Open MBOX File <ArrowRight className="w-4 h-4" />
            </a>
            <a href="#features" className="px-8 py-4 rounded-full font-bold tracking-wide border border-border/40 hover:bg-muted/10 transition-colors">
              Explore Features
            </a>
          </div>

          <div className="flex items-center justify-center gap-8 text-sm font-mono text-muted-foreground">
            <span className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /> Local processing</span>
            <span className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /> No mailbox upload</span>
            <span className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /> Privacy-first</span>
          </div>
        </div>

        {/* 03. Product UI Hero Mockup */}
        <div className="max-w-5xl mx-auto px-6 mt-20 relative z-10">
          <div className="rounded-2xl border border-white/10 bg-[#0c0c0e] shadow-2xl overflow-hidden aspect-[16/10] relative flex flex-col">
            <div className="h-10 bg-[#121212] border-b border-white/5 flex items-center px-4 gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-white/10" />
                <div className="w-3 h-3 rounded-full bg-white/10" />
                <div className="w-3 h-3 rounded-full bg-white/10" />
              </div>
              <div className="mx-auto font-mono text-[10px] text-muted-foreground flex items-center gap-2">
                <Lock className="w-3 h-3" /> local-session • MBOX Viewer
              </div>
              <div className="font-mono text-[10px] border border-white/10 px-2 py-0.5 rounded opacity-50">⌘ K</div>
            </div>
            
            <div className="flex-1 flex font-mono text-xs">
              <div className="w-48 border-r border-white/5 p-4 flex flex-col gap-6 opacity-80">
                <div className="flex flex-col gap-2">
                  <div className="text-primary font-bold">Inbox</div>
                  <div>Tagged Evidence</div>
                  <div>Attachments</div>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="text-[9px] uppercase tracking-widest opacity-50 mb-1">Investigate</div>
                  <div>Timeline</div>
                  <div>Analytics</div>
                </div>
                <div className="flex flex-col gap-2">
                  <div className="text-[9px] uppercase tracking-widest opacity-50 mb-1">Forensics</div>
                  <div>Integrity</div>
                  <div>Findings</div>
                </div>
              </div>
              
              <div className="flex-1 border-r border-white/5 flex flex-col">
                <div className="h-12 border-b border-white/5 flex items-center px-4 opacity-50">Search emails...</div>
                <div className="p-4 flex flex-col gap-4">
                  <div className="p-3 border border-primary/20 bg-primary/5 rounded">
                    <div className="font-bold text-foreground">Project Update</div>
                    <div className="opacity-50 mt-1">Alice Johnson</div>
                  </div>
                  <div className="p-3 border border-white/5 rounded opacity-50">
                    <div className="font-bold">Security Alert</div>
                    <div className="mt-1">GitHub</div>
                  </div>
                  <div className="p-3 border border-white/5 rounded opacity-50">
                    <div className="font-bold">Invoice #8291</div>
                    <div className="mt-1">Finance</div>
                  </div>
                </div>
              </div>

              <div className="flex-[1.5] p-6 bg-[#09090b]">
                <div className="font-sans text-xl font-bold mb-4">Project Update</div>
                <div className="flex items-center gap-2 opacity-50 mb-8 border-b border-white/5 pb-4">
                  <span>From: alice@example.com</span>
                </div>
                
                <div className="bg-[#121212] border border-white/10 rounded p-4 mb-6">
                  <div className="text-[10px] uppercase tracking-widest opacity-50 mb-3 border-b border-white/5 pb-2">Authentication Analysis</div>
                  <div className="flex items-center justify-between mb-2"><span>SPF</span> <span className="text-primary">PASS</span></div>
                  <div className="flex items-center justify-between mb-2"><span>DKIM</span> <span className="text-primary">PASS</span></div>
                  <div className="flex items-center justify-between"><span>DMARC</span> <span className="text-primary">PASS</span></div>
                </div>
                
                <div className="bg-[#121212] border border-white/10 rounded p-4">
                  <div className="text-[10px] uppercase tracking-widest opacity-50 mb-3 border-b border-white/5 pb-2">Attachments</div>
                  <div className="flex items-center gap-2 opacity-80"><Paperclip className="w-3 h-3" /> project-brief.pdf</div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating UI elements */}
          <div className="absolute -right-8 top-1/3 bg-background border border-white/10 shadow-xl rounded-lg p-4 font-mono text-[10px] hidden lg:block">
            <div className="opacity-50 mb-1 uppercase tracking-widest">SHA-256 Verified</div>
            <div className="text-primary font-bold text-sm">7b5a91d4e83c...</div>
          </div>
          <div className="absolute -left-8 bottom-1/4 bg-background border border-white/10 shadow-xl rounded-lg p-4 font-mono text-[10px] hidden lg:block">
            <div className="opacity-50 mb-1 uppercase tracking-widest">Dataset Processed</div>
            <div className="font-bold text-sm">52,847 Emails</div>
            <div className="font-bold text-sm mt-1">11,402 Attachments</div>
          </div>
        </div>
      </main>

      {/* 04. Open MBOX / Drop Zone */}
      <section id="upload" className="py-24 bg-[#121212] border-y border-white/5">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black mb-4">Your mailbox. Your device.</h2>
            <p className="text-muted-foreground font-mono text-sm">Your mailbox is processed locally in your browser and is never uploaded.</p>
          </div>
          
          <LandingUploader />
        </div>
      </section>

      {/* 05. Pillars */}
      <section id="features" className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-24">
            <h2 className="text-4xl font-black mb-6">Built for More Than Reading.</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">A digital forensics workstation that runs natively in your browser.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-[#121212] border border-white/5 p-8 rounded-2xl">
              <Search className="w-8 h-8 text-primary mb-6" />
              <h3 className="text-2xl font-bold mb-4 font-sans tracking-tight">Explore</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">Navigate massive archives effortlessly.</p>
              <ul className="space-y-3 font-mono text-xs opacity-70">
                <li>• Fast email browsing</li>
                <li>• Powerful query search</li>
                <li>• Advanced filters (has:attachment)</li>
                <li>• Contact extraction</li>
              </ul>
            </div>
            
            <div className="bg-[#121212] border border-white/5 p-8 rounded-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
              <Activity className="w-8 h-8 text-primary mb-6" />
              <h3 className="text-2xl font-bold mb-4 font-sans tracking-tight">Analyze</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">Turn an archive into intelligence.</p>
              <ul className="space-y-3 font-mono text-xs opacity-70">
                <li>• Communication patterns</li>
                <li>• Timeline analysis</li>
                <li>• Top sender statistics</li>
                <li>• Domain analytics</li>
              </ul>
            </div>

            <div className="bg-[#121212] border border-white/5 p-8 rounded-2xl">
              <Binary className="w-8 h-8 text-primary mb-6" />
              <h3 className="text-2xl font-bold mb-4 font-sans tracking-tight">Investigate</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">Inspect the evidence behind every message.</p>
              <ul className="space-y-3 font-mono text-xs opacity-70">
                <li>• Header & Routing analysis</li>
                <li>• SPF/DKIM/DMARC results</li>
                <li>• SHA-256 file integrity</li>
                <li>• Investigation findings log</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 08. Privacy Architecture */}
      <section id="privacy" className="py-32 bg-[#121212] border-y border-white/5">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-black mb-6 leading-tight">Your emails don't need to leave your computer.</h2>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                The application runs entirely in your browser. All parsing, indexing, and analysis happens locally using Web Workers and IndexedDB.
              </p>
              
              <div className="space-y-4 font-mono text-sm">
                <div className="flex items-center gap-3 text-red-400">
                  <div className="w-6 h-6 rounded flex items-center justify-center bg-red-500/10 border border-red-500/20">✕</div>
                  No mailbox upload to servers
                </div>
                <div className="flex items-center gap-3 text-red-400">
                  <div className="w-6 h-6 rounded flex items-center justify-center bg-red-500/10 border border-red-500/20">✕</div>
                  No cloud email API access required
                </div>
                <div className="flex items-center gap-3 text-red-400">
                  <div className="w-6 h-6 rounded flex items-center justify-center bg-red-500/10 border border-red-500/20">✕</div>
                  No remote storage or tracking
                </div>
              </div>
            </div>
            
            <div className="bg-[#09090b] border border-white/10 rounded-2xl p-8 font-mono text-xs text-center relative">
              <div className="text-muted-foreground tracking-widest uppercase mb-8">Your Device</div>
              <div className="border border-white/20 p-6 rounded-lg bg-[#121212] relative z-10">
                <div className="font-bold text-primary mb-4 text-sm">MBOX Viewer Architecture</div>
                <div className="space-y-2 text-muted-foreground">
                  <div className="bg-white/5 p-2 rounded">Web Worker Streaming Parser</div>
                  <div className="text-xl">↓</div>
                  <div className="bg-white/5 p-2 rounded">IndexedDB Local Storage</div>
                  <div className="text-xl">↓</div>
                  <div className="bg-white/5 p-2 rounded">Search & Analytics UI</div>
                </div>
              </div>
              <div className="absolute top-1/2 -left-6 bg-background px-2 text-muted-foreground transform -rotate-90">.MBOX FILE</div>
            </div>
          </div>
        </div>
      </section>

      {/* 13. How It Works */}
      <section className="py-32">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-3xl font-black mb-16 text-center">How It Works</h2>
          
          <div className="grid md:grid-cols-3 gap-12 relative">
            <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-px bg-gradient-to-r from-transparent via-border to-transparent -z-10" />
            
            <div className="text-center">
              <div className="w-24 h-24 mx-auto bg-[#121212] border border-white/10 rounded-2xl flex items-center justify-center mb-6 text-3xl font-black text-primary/50 shadow-inner">01</div>
              <h3 className="text-xl font-bold mb-3">Open</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Choose or drop your .mbox archive. Supports Google Takeout, Thunderbird, and standard MBOX exports.</p>
            </div>
            
            <div className="text-center">
              <div className="w-24 h-24 mx-auto bg-[#121212] border border-white/10 rounded-2xl flex items-center justify-center mb-6 text-3xl font-black text-primary/50 shadow-inner">02</div>
              <h3 className="text-xl font-bold mb-3">Process</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Web Workers stream and parse the massive archive locally into your browser's IndexedDB without crashing the UI.</p>
            </div>

            <div className="text-center">
              <div className="w-24 h-24 mx-auto bg-[#121212] border border-white/10 rounded-2xl flex items-center justify-center mb-6 text-3xl font-black text-primary/50 shadow-inner">03</div>
              <h3 className="text-xl font-bold mb-3">Investigate</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">Search instantly, analyze chronologically, inspect technical headers, and export a cryptographic evidence manifest.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 15. Final CTA */}
      <section className="py-32 bg-primary text-primary-foreground border-y border-white/10">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-black mb-6 text-background">Your archive has more to tell you.</h2>
          <p className="text-xl opacity-80 mb-12 text-background max-w-2xl mx-auto">
            Open an MBOX archive and start exploring your email data directly in your browser.
          </p>
          <a href="#upload" className="bg-background text-primary px-10 py-5 rounded-full font-bold tracking-wide text-lg inline-flex items-center gap-3 hover:shadow-2xl hover:scale-105 transition-all duration-300">
            Open MBOX File <ArrowRight className="w-5 h-5" />
          </a>
          <div className="mt-8 font-mono text-xs opacity-70 text-background uppercase tracking-widest flex items-center justify-center gap-4">
            <span>No Account</span> <span>•</span> <span>No Upload</span> <span>•</span> <span>Local Only</span>
          </div>
        </div>
      </section>

      {/* 16. Footer */}
      <footer className="py-12 bg-[#050505] border-t border-white/5 font-mono text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between gap-8">
          <div className="max-w-xs">
            <div className="font-bold text-foreground mb-4 text-sm tracking-widest">&gt;_ MBOX_VIEWER</div>
            <p className="opacity-70 leading-relaxed mb-6">A privacy-first email archive analysis and digital forensics platform.</p>
            <p className="font-mono text-xs text-muted-foreground">
              Designed & developed by{" "}
              <a
                href="https://rishvinreddy.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground/70 transition-colors hover:text-primary"
              >
                Rishvin Reddy ↗
              </a>
            </p>
          </div>
          
          <div className="flex gap-16">
            <div className="flex flex-col gap-3">
              <span className="font-bold text-foreground tracking-widest uppercase mb-1">Product</span>
              <a href="#features" className="hover:text-primary transition-colors">Viewer</a>
              <a href="#forensics" className="hover:text-primary transition-colors">Forensics</a>
              <a href="#privacy" className="hover:text-primary transition-colors">Privacy</a>
            </div>
            <div className="flex flex-col gap-3">
              <span className="font-bold text-foreground tracking-widest uppercase mb-1">Resources</span>
              <a href="https://github.com" className="hover:text-primary transition-colors">GitHub</a>
              <a href="https://github.com" className="hover:text-primary transition-colors">Documentation</a>
              <a href="https://github.com/issues" className="hover:text-primary transition-colors">Issues</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
