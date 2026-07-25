import { useMailVaultStore } from '@/store';
import { db } from '@/lib/db';
import { ThreadEngine } from '@/lib/analysis/threadEngine';
import { getBenchmarkObserver } from '@/lib/benchmarks/core/observer';
import type { IBenchmarkObserver } from '@/lib/benchmarks/core/noopObserver';

const CHUNK_SIZE = 1024 * 1024 * 4; // Start with 4MB chunks
const MAX_WORKERS = navigator.hardwareConcurrency ? Math.max(1, navigator.hardwareConcurrency - 1) : 3;

export class MboxCoordinator {
  private file: File;
  private mailboxId: string;
  private workers: Worker[] = [];
  private activeWorkers = 0;
  private messageQueue: Uint8Array[] = [];
  private isReading = false;
  private processedBytes = 0;
  private parsedEmails = 0;
  private observer: IBenchmarkObserver;

  constructor(file: File) {
    this.file = file;
    this.mailboxId = crypto.randomUUID();
    this.observer = getBenchmarkObserver(false);
    
    // Initialize workers
    for (let i = 0; i < MAX_WORKERS; i++) {
      const worker = new Worker(new URL('@/workers/parse.worker.ts', import.meta.url));
      worker.onmessage = this.handleWorkerMessage.bind(this);
      this.workers.push(worker);
    }
  }

  public getMailboxId() {
    return this.mailboxId;
  }

  private handleWorkerMessage(e: MessageEvent) {
    const { type, payload } = e.data;
    if (type === 'PARSE_SUCCESS' || type === 'PARSE_ERROR') {
      this.activeWorkers--;
      if (type === 'PARSE_SUCCESS') {
        this.parsedEmails++;
        useMailVaultStore.getState().updateProgress({ parsedEmails: this.parsedEmails });
        this.observer.observeParseResult({
          success: true,
          isPartial: payload?.isPartial,
          attachmentsCount: payload?.attachmentsCount,
          warningsCount: payload?.warningsCount
        });
      } else {
        this.observer.observeParseResult({ success: false });
      }
      this.dispatchNext();
    }
  }

  private dispatchNext() {
    if (this.messageQueue.length > 0 && this.activeWorkers < this.workers.length) {
      const messageBuffer = this.messageQueue.shift();
      // Find an idle worker
      // For simplicity, we just round-robin or take any since we track active count.
      // A better approach is to keep track of idle worker indices.
      const workerIndex = this.parsedEmails % this.workers.length; 
      const worker = this.workers[workerIndex]; // simplified assignment
      
      this.activeWorkers++;
      worker.postMessage({
        type: 'PARSE_MESSAGE',
        payload: {
          rawMessage: messageBuffer,
          mailboxId: this.mailboxId,
        }
      });
    } else if (this.messageQueue.length === 0 && !this.isReading && this.activeWorkers === 0) {
      // Done processing
      (async () => {
        try {
          await db.mailboxes.update(this.mailboxId, { status: 'completed' });
          await this.observer.completeImport();
          // Run Phase 2 Thread Reconstruction automatically
          await ThreadEngine.reconstructThreads(this.mailboxId);
        } catch (err) {
          console.error("Post-parsing analysis failed:", err);
        } finally {
          useMailVaultStore.getState().setParsing(false);
        }
      })();
    }
  }

  public async start() {
    const benchmarkEnabled = useMailVaultStore.getState().benchmarkMode;
    this.observer = getBenchmarkObserver(benchmarkEnabled);
    this.observer.startImport(this.file.name, this.file.size);

    useMailVaultStore.getState().setParsing(true);
    useMailVaultStore.getState().updateProgress({ 
      totalBytes: this.file.size, 
      processedBytes: 0,
      parsedEmails: 0
    });

    let fileHash = 'Skipped (File too large)';
    try {
      // Only hash files < 500MB to prevent browser OOM crashes on arrayBuffer()
      if (this.file.size < 500 * 1024 * 1024) {
        const buffer = await this.file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        fileHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (err) {
      console.warn("Failed to compute MBOX hash:", err);
      fileHash = 'Hash Failed';
    }

    await db.mailboxes.put({
      id: this.mailboxId,
      filename: this.file.name,
      size: this.file.size,
      hash: fileHash,
      totalEmails: 0,
      processedEmails: 0,
      status: 'parsing',
      lastUpdated: new Date(),
      parserVersion: 2
    });

    this.isReading = true;
    this.readChunks();
  }

  private async readChunks() {
    const stream = this.file.stream();
    const reader = stream.getReader();
    
    let leftover = new Uint8Array(0);
    const fromStr = '\nFrom ';
    const encoder = new TextEncoder();
    const fromBytes = encoder.encode(fromStr);

    try {
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          // Process remaining leftover as a message
          if (leftover.length > 0) {
            this.messageQueue.push(leftover);
          }
          this.isReading = false;
          this.dispatchNext();
          break;
        }

        if (value) {
          this.processedBytes += value.length;
          useMailVaultStore.getState().updateProgress({ processedBytes: this.processedBytes });
          
          const buffer = new Uint8Array(leftover.length + value.length);
          buffer.set(leftover);
          buffer.set(value, leftover.length);

          let searchStartIndex = 1;
          
          // If the file starts with "From " (without newline), handle it
          if (buffer.length > 5 && new TextDecoder().decode(buffer.slice(0, 5)) === 'From ') {
            searchStartIndex = 5;
          }

          let cursor = 0;
          while (true) {
            const boundaryIndex = this.indexOfBuffer(buffer, fromBytes, searchStartIndex);
            
            if (boundaryIndex !== -1) {
              const messageBuffer = buffer.slice(cursor, boundaryIndex);
              
              if (messageBuffer.length > 0) {
                this.messageQueue.push(messageBuffer);
                this.dispatchNext();
              }
              
              cursor = boundaryIndex; // Points to \nFrom
              searchStartIndex = cursor + 1; // Search past this newline
            } else {
              break;
            }
          }
          
          leftover = buffer.slice(cursor);
        }
      }
    } catch (err) {
      console.error("Error reading file:", err);
      this.isReading = false;
    }
  }

  // Simple buffer index search
  private indexOfBuffer(source: Uint8Array, search: Uint8Array, start = 0): number {
    for (let i = start; i <= source.length - search.length; i++) {
      let found = true;
      for (let j = 0; j < search.length; j++) {
        if (source[i + j] !== search[j]) {
          found = false;
          break;
        }
      }
      if (found) return i;
    }
    return -1;
  }

  public terminate() {
    this.workers.forEach(w => w.terminate());
  }
}
