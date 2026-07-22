"use client";

import * as React from "react";
import { Command } from "cmdk";
import { useMailVaultStore } from "@/store";
import { Inbox, Tag, BarChart3, Paperclip, Clock, FileText, Search, Settings, Command as CmdIcon, Info } from "lucide-react";
import { db } from "@/lib/db";
import { useLiveQuery } from "dexie-react-hooks";

export function CommandPalette() {
  const [open, setOpen] = React.useState(false);
  const { setViewMode, setSearchQuery } = useMailVaultStore();
  const metadata = useLiveQuery(() => db.mailboxes.toArray(), []);

  // Toggle the menu when ⌘K is pressed
  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/50 backdrop-blur-sm">
      <div 
        className="fixed inset-0" 
        onClick={() => setOpen(false)} 
      />
      
      <Command 
        className="w-full max-w-xl bg-[#121212] border border-primary/20 rounded-xl shadow-2xl overflow-hidden flex flex-col relative z-10 font-mono animate-in fade-in zoom-in-95 duration-200"
        label="Global Command Menu"
      >
        <div className="flex items-center px-4 border-b border-border/20">
          <Search className="w-4 h-4 text-primary mr-2" />
          <Command.Input 
            autoFocus
            placeholder="Type a command or search..." 
            className="flex-1 bg-transparent py-4 outline-none text-sm placeholder:text-muted-foreground focus:ring-0"
          />
          <kbd className="text-[10px] bg-muted/30 px-2 py-0.5 rounded text-muted-foreground border border-border/40">ESC</kbd>
        </div>

        <Command.List className="max-h-[300px] overflow-y-auto p-2 custom-scrollbar">
          <Command.Empty className="p-4 text-center text-sm text-muted-foreground">
            No results found.
          </Command.Empty>

          <Command.Group heading="Navigation" className="text-xs text-muted-foreground uppercase tracking-widest px-2 py-2">
            <Command.Item 
              onSelect={() => { setViewMode('inbox'); setOpen(false); }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-primary/20 hover:text-primary cursor-pointer mt-1"
            >
              <Inbox className="w-4 h-4" /> Go to Inbox
            </Command.Item>
            
            <Command.Item 
              onSelect={() => { setViewMode('evidence'); setOpen(false); }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-primary/20 hover:text-primary cursor-pointer"
            >
              <Tag className="w-4 h-4" /> Go to Tagged Evidence
            </Command.Item>

            <Command.Item 
              onSelect={() => { setViewMode('timeline'); setOpen(false); }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-primary/20 hover:text-primary cursor-pointer"
            >
              <Clock className="w-4 h-4" /> Explore Timeline
            </Command.Item>

            <Command.Item 
              onSelect={() => { setViewMode('analysis'); setOpen(false); }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-primary/20 hover:text-primary cursor-pointer"
            >
              <BarChart3 className="w-4 h-4" /> View Analysis
            </Command.Item>

            <Command.Item 
              onSelect={() => { setViewMode('attachments'); setOpen(false); }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-primary/20 hover:text-primary cursor-pointer"
            >
              <Paperclip className="w-4 h-4" /> View Attachments
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Case Management" className="text-xs text-muted-foreground uppercase tracking-widest px-2 py-2 border-t border-border/20 mt-2">
            <Command.Item 
              onSelect={() => { setViewMode('manifest'); setOpen(false); }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-primary/20 hover:text-primary cursor-pointer mt-1"
            >
              <FileText className="w-4 h-4" /> Open Evidence Manifest
            </Command.Item>

            {metadata && metadata.length > 0 && (
              <Command.Item 
                onSelect={() => {
                  db.delete().then(() => { window.location.href = '/'; });
                }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-500/20 cursor-pointer"
              >
                <Settings className="w-4 h-4" /> Clear Local Database
              </Command.Item>
            )}

            <Command.Item 
              onSelect={() => { setViewMode('about'); setOpen(false); }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-primary/20 hover:text-primary cursor-pointer mt-1"
            >
              <Info className="w-4 h-4" /> About MBOX Viewer
            </Command.Item>
          </Command.Group>

          <Command.Group heading="Quick Filters" className="text-xs text-muted-foreground uppercase tracking-widest px-2 py-2 border-t border-border/20 mt-2">
            <Command.Item 
              onSelect={() => { 
                setViewMode('inbox'); 
                setSearchQuery('has:attachment'); 
                setOpen(false); 
              }}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-primary/20 hover:text-primary cursor-pointer mt-1"
            >
              <Search className="w-4 h-4" /> Filter: Has Attachments
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}
