import PostalMime from 'postal-mime';
import { db } from '@/lib/db';

const generateId = () => crypto.randomUUID();

function decodeRFC2047(text: string | null): string | null {
  if (!text) return text;
  try {
    return text.replace(/=\?([^?]+)\?([BQbq])\?([^?]+)\?=/g, (match, charset, encoding, data) => {
      if (encoding.toUpperCase() === 'B') {
        try { return decodeURIComponent(escape(atob(data))); } catch(e) { return atob(data); }
      } else if (encoding.toUpperCase() === 'Q') {
        let q = data.replace(/_/g, ' ');
        q = q.replace(/=([0-9A-Fa-f]{2})/g, (m: string, hex: string) => String.fromCharCode(parseInt(hex, 16)));
        try { return decodeURIComponent(escape(q)); } catch(e) { return q; }
      }
      return match;
    });
  } catch (err) {
    return text;
  }
}

function parseRawHeaders(buffer: Uint8Array): { key: string, value: string }[] {
  const decoder = new TextDecoder('utf-8', { fatal: false });
  const headerStr = decoder.decode(buffer.slice(0, 102400));
  
  const headerEndCRLF = headerStr.indexOf('\r\n\r\n');
  const headerEndLF = headerStr.indexOf('\n\n');
  let headerEnd = headerEndCRLF;
  if (headerEnd === -1 || (headerEndLF !== -1 && headerEndLF < headerEnd)) {
      headerEnd = headerEndLF;
  }
  
  const rawHeaders = headerEnd === -1 ? headerStr : headerStr.substring(0, headerEnd);
  
  // Unfold headers
  const unfoldedHeaders = rawHeaders.replace(/\r?\n[ \t]+/g, ' ');
  const headerLines = unfoldedHeaders.split(/\r?\n/);
  
  const headersArr: { key: string, value: string }[] = [];
  for (const line of headerLines) {
      const colonIdx = line.indexOf(':');
      if (colonIdx !== -1) {
          const key = line.substring(0, colonIdx).trim().toLowerCase();
          const value = line.substring(colonIdx + 1).trim();
          headersArr.push({ key, value });
      }
  }
  return headersArr;
}

function getHeader(headers: { key: string, value: string }[], keyName: string): string | null {
  const h = headers.find(h => h.key === keyName.toLowerCase());
  return h ? h.value : null;
}

function getHeaders(headers: { key: string, value: string }[], keyName: string): string[] {
  return headers.filter(h => h.key === keyName.toLowerCase()).map(h => h.value);
}

self.onmessage = async (e: MessageEvent) => {
  const { type, payload } = e.data;

  if (type === 'PARSE_MESSAGE') {
    const { rawMessage, mailboxId, threadIdMap } = payload;
    
    try {
      // Strip any leading newlines that might be left over from the MBOX chunk splitting
      let startIndex = 0;
      while (startIndex < rawMessage.length && (rawMessage[startIndex] === 10 || rawMessage[startIndex] === 13)) {
        startIndex++;
      }
      
      const cleanRawMessage = rawMessage.slice(startIndex);

      // 1. Calculate SHA-256 of raw message
      const hashBuffer = await crypto.subtle.digest('SHA-256', cleanRawMessage);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      // 2. Extract MBOX Envelope
      let firstNewline = -1;
      for (let i = 0; i < cleanRawMessage.length; i++) {
        if (cleanRawMessage[i] === 10) { // '\n'
          firstNewline = i;
          break;
        }
      }

      const firstLineBytes = cleanRawMessage.slice(0, firstNewline > -1 ? firstNewline : cleanRawMessage.length);
      const firstLineStr = new TextDecoder().decode(firstLineBytes).trim();
      
      let rfc822Buffer = cleanRawMessage;
      let mboxEnvelope = undefined;

      if (firstLineStr.startsWith('From ')) {
        const parts = firstLineStr.split(' ');
        const sender = parts[1] || null;
        const timestamp = parts.slice(2).join(' ') || null;
        mboxEnvelope = { sender, timestamp, raw: firstLineStr };
        rfc822Buffer = cleanRawMessage.slice(firstNewline + 1);
      }

      // 3. Parse using PostalMime
      const parser = new PostalMime();
      const parsed = await parser.parse(rfc822Buffer);
      const emailId = parsed.messageId || generateId();

      // 4. Fallback Header Parsing
      const rawHeadersArr = parseRawHeaders(rfc822Buffer);
      let fallbackUsed = false;
      const parserWarnings: string[] = [];
      let parserStatus: 'success' | 'partial' | 'failed' = 'success';

      // Ensure we have a subject
      let subject: string | null = parsed.subject || null;
      if (typeof subject !== 'string' || subject.trim() === '') {
        const fallbackSubject = getHeader(rawHeadersArr, 'subject');
        if (fallbackSubject) {
          subject = decodeRFC2047(fallbackSubject);
          fallbackUsed = true;
          parserWarnings.push('Subject recovered from raw headers');
        } else {
          subject = null;
          parserWarnings.push('Missing Subject');
        }
      } else {
        subject = subject.trim();
      }

      // Ensure we have a from
      let from = (parsed.from as any) || null;
      if (!from || !from.address) {
        const fallbackFrom = getHeader(rawHeadersArr, 'from');
        if (fallbackFrom) {
          const match = fallbackFrom.match(/(?:(.*)<)?([^<>]+@[^<>]+)>?/);
          if (match) {
            from = {
              name: decodeRFC2047(match[1]?.trim().replace(/"/g, '') || null),
              address: match[2].trim()
            };
            fallbackUsed = true;
            parserWarnings.push('From recovered from raw headers');
          } else {
             from = { name: null, address: decodeRFC2047(fallbackFrom) };
             fallbackUsed = true;
             parserWarnings.push('From recovered from raw headers (unstructured)');
          }
        } else {
           from = null;
           parserWarnings.push('Missing From address');
        }
      }

      // Date normalization
      let date: string | null = null;
      let dateSource: 'date-header' | 'received-header' | 'mbox-envelope' | null = null;
      
      if (parsed.date) {
        date = new Date(parsed.date).toISOString();
        dateSource = 'date-header';
      } else {
        const dateHeader = getHeader(rawHeadersArr, 'date');
        if (dateHeader) {
           const d = new Date(dateHeader);
           if (!isNaN(d.getTime())) {
             date = d.toISOString();
             dateSource = 'date-header';
             fallbackUsed = true;
           }
        }
      }

      if (!date) {
        // Iterate through all Received headers, picking the first valid date we find
        const receivedHeaders = getHeaders(rawHeadersArr, 'received');
        for (const receivedHeader of receivedHeaders) {
          const match = receivedHeader.match(/;\s*(.*)$/);
          if (match) {
             const d = new Date(match[1]);
             if (!isNaN(d.getTime())) {
               date = d.toISOString();
               dateSource = 'received-header';
               fallbackUsed = true;
               parserWarnings.push('Date recovered from Received header');
               break;
             }
          }
        }
      }
      
      if (!date && mboxEnvelope?.timestamp) {
         const d = new Date(mboxEnvelope.timestamp);
         if (!isNaN(d.getTime())) {
           date = d.toISOString();
           dateSource = 'mbox-envelope';
           fallbackUsed = true;
           parserWarnings.push('Date recovered from MBOX envelope');
         }
      }

      if (!date) {
         parserWarnings.push('Missing Date');
      }

      // Destinations
      const to = (parsed.to as any) || [];
      const extractList = (key: string) => getHeaders(rawHeadersArr, key).flatMap(h => h.split(',')).map(s => s.trim()).filter(Boolean);
      const deliveredTo = extractList('delivered-to');
      const xOriginalTo = extractList('x-original-to');
      const envelopeTo = extractList('envelope-to');

      // Auth Parsing
      const authHeader = getHeader(rawHeadersArr, 'authentication-results') || getHeader(rawHeadersArr, 'arc-authentication-results') || getHeader(rawHeadersArr, 'received-spf') || null;
      
      let spf = null;
      let dkim = null;
      let dmarc = null;
      
      if (authHeader) {
        const spfMatch = authHeader.match(/spf=(pass|fail|softfail|neutral|none|temperror|permerror)/i);
        if (spfMatch) spf = spfMatch[1].toUpperCase();
        
        const dkimMatch = authHeader.match(/dkim=(pass|fail|softfail|neutral|none|temperror|permerror)/i);
        if (dkimMatch) dkim = dkimMatch[1].toUpperCase();
        
        const dmarcMatch = authHeader.match(/dmarc=(pass|fail|softfail|neutral|none|temperror|permerror)/i);
        if (dmarcMatch) dmarc = dmarcMatch[1].toUpperCase();
      }

      const authentication = {
        spf,
        dkim,
        dmarc,
        source: authHeader ? 'headers' : null,
        raw: authHeader
      };

      // Extract IP
      let originatingIp = '';
      const receivedHeaders = getHeaders(rawHeadersArr, 'received');
      for (const received of receivedHeaders) {
        const ipMatch = received.match(/\[(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\]/);
        if (ipMatch) {
          originatingIp = ipMatch[1];
          // We can break here if we want the first IP, or continue to get the origin. Usually the last valid IP is the origin in a chain.
        }
      }

      if (!subject || !from || !date) {
        parserStatus = 'partial';
      }

      // 5. Handle attachments
      const attachmentIds: string[] = [];
      if (parsed.attachments && parsed.attachments.length > 0) {
        for (const att of parsed.attachments) {
          const attId = generateId();
          attachmentIds.push(attId);
          
          let attSha256: string | undefined;
          if (att.content) {
            const buffer = typeof att.content === 'string' ? new TextEncoder().encode(att.content) : att.content;
            const attHashBuffer = await crypto.subtle.digest('SHA-256', buffer as ArrayBuffer);
            attSha256 = Array.from(new Uint8Array(attHashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
          }

          await db.attachments.put({
            id: attId,
            emailId,
            filename: att.filename || 'unknown',
            mimeType: att.mimeType,
            size: typeof att.content === 'string' ? new Blob([att.content]).size : att.content.byteLength,
            content: new Blob([att.content as any], { type: att.mimeType }),
            sha256: attSha256
          });
          
          // IOC: Attachment Hash
          if (attSha256) {
             await processIocCandidate('sha256', attSha256, emailId, 'attachment', 'hash', date ? new Date(date) : null);
          }
        }
      }

      // 6. Save to Dexie
      await db.emails.put({
        id: emailId,
        subject,
        from,
        to,
        cc: (parsed.cc as any) || [],
        bcc: (parsed.bcc as any) || [],
        deliveredTo,
        xOriginalTo,
        envelopeTo,
        date,
        dateSource,
        html: parsed.html,
        text: parsed.text,
        headers: rawHeadersArr,
        isRead: false,
        isStarred: false,
        hasAttachments: attachmentIds.length > 0,
        attachmentIds,
        hash: hashHex,
        originatingIp,
        mboxEnvelope,
        authentication,
        parserStatus,
        parserWarnings,
        fallbackUsed
      });

      // Update Search Index
      await db.searchIndex.put({
        id: emailId,
        text: `${subject || ''} ${from?.address || ''} ${from?.name || ''} ${parsed.text || ''}`.toLowerCase()
      });

      // 7. IOC Extraction Pipeline
      const observedDate = date ? new Date(date) : null;
      
      // Message-ID
      if (parsed.messageId) {
        await processIocCandidate('message-id', parsed.messageId, emailId, 'header', 'Message-ID', observedDate);
      }
      
      // From
      if (from?.address) {
        await processIocCandidate('email', from.address, emailId, 'header', 'From', observedDate);
        const domain = from.address.split('@')[1];
        if (domain) await processIocCandidate('domain', domain, emailId, 'header', 'From Domain', observedDate);
      }
      
      // To, CC, BCC
      const allRecipients = [...to, ...((parsed.cc as any) || []), ...((parsed.bcc as any) || [])];
      for (const rec of allRecipients) {
         if (rec.address) {
           await processIocCandidate('email', rec.address, emailId, 'header', 'Recipient', observedDate);
         }
      }
      
      // Originating IP
      if (originatingIp) {
         await processIocCandidate('ipv4', originatingIp, emailId, 'routing', 'Received IP', observedDate);
      }

      // URLs in Body
      const urlRegex = /(https?:\/\/[^\s<]+[^<.,:;"')\]\s])/g;
      if (parsed.text) {
         const urls = parsed.text.match(urlRegex) || [];
         for (const u of urls) {
           await processIocCandidate('url', u, emailId, 'body', 'Text URL', observedDate);
         }
      }
      if (parsed.html) {
         // Also extract URLs from hrefs if needed, or just run the regex
         const urls = parsed.html.match(urlRegex) || [];
         for (const u of urls) {
           await processIocCandidate('url', u, emailId, 'html', 'HTML URL', observedDate);
         }
      }
      
      // Raw Hash
      await processIocCandidate('sha256', hashHex, emailId, 'routing', 'MBOX Record', observedDate);

      // Send success back to coordinator
      self.postMessage({ 
        type: 'PARSE_SUCCESS', 
        payload: { 
          emailId,
          attachmentsCount: attachmentIds.length,
          isPartial: parserStatus === 'partial',
          warningsCount: parserWarnings.length
        } 
      });
    } catch (error) {
      console.error("Worker parsing error:", error);
      self.postMessage({ type: 'PARSE_ERROR', payload: { error: String(error) } });
    }
  }
};

// IOC Helper
async function processIocCandidate(
  type: 'email' | 'domain' | 'hostname' | 'ipv4' | 'ipv6' | 'url' | 'sha256' | 'sha1' | 'md5' | 'message-id', 
  value: string, 
  emailId: string, 
  source: 'header' | 'body' | 'html' | 'attachment' | 'authentication' | 'routing', 
  field: string | undefined, 
  observedAt: Date | null
) {
  if (!value || value.trim() === '') return;
  
  let normalized = value.trim();
  
  // Normalization
  if (type === 'email' || type === 'domain' || type === 'hostname') {
    normalized = normalized.toLowerCase();
    // Remove trailing dots from domains
    if (normalized.endsWith('.')) normalized = normalized.slice(0, -1);
  } else if (type === 'url') {
    try {
      const u = new URL(normalized);
      normalized = u.toString();
      
      // Auto-extract domain from URL
      if (u.hostname) {
         await processIocCandidate('domain', u.hostname, emailId, source, 'URL Domain', observedAt);
      }
    } catch(e) {
      return; // Invalid URL, skip
    }
  } else if (type === 'message-id') {
    if (normalized.startsWith('<') && normalized.endsWith('>')) {
       normalized = normalized.slice(1, -1);
    }
  }

  // Find existing deduplicated record
  const existing = await db.iocs.where('normalizedValue').equals(normalized).first();
  // Double check type to prevent domain vs hostname collisions
  const isExactMatch = existing && existing.type === type;
  
  let iocId = isExactMatch ? existing.id : crypto.randomUUID();
  
  if (isExactMatch) {
    await db.iocs.update(iocId, {
      observationCount: existing.observationCount + 1,
      lastSeen: observedAt && existing.lastSeen ? (observedAt > existing.lastSeen ? observedAt : existing.lastSeen) : existing.lastSeen || observedAt,
      firstSeen: observedAt && existing.firstSeen ? (observedAt < existing.firstSeen ? observedAt : existing.firstSeen) : existing.firstSeen || observedAt,
    });
  } else {
    await db.iocs.put({
      id: iocId,
      type,
      normalizedValue: normalized,
      displayValue: value,
      firstSeen: observedAt,
      lastSeen: observedAt,
      observationCount: 1
    });
  }
  
  // Store provenance observation
  await db.iocObservations.put({
    id: crypto.randomUUID(),
    indicatorId: iocId,
    emailId,
    source,
    field,
    observedAt
  });
}
