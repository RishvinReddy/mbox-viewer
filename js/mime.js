// Extremely rudimentary MIME parser for Version 1. 
// Real email parsing is incredibly complex. For V1, we do basic extraction.
import { decodeMimeWords } from './utils.js';

export function parseEmail(rawEmail) {
    const email = {
        id: window.crypto && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2),
        raw: rawEmail,
        headers: {},
        subject: 'No Subject',
        from: 'Unknown',
        to: 'Unknown',
        date: '',
        originIp: 'N/A',
        spf: 'NONE',
        dkim: 'NONE',
        dmarc: 'NONE',
        body: '',
        isHtml: false,
        attachments: []
    };

    // Separate headers and body
    const headerEndIndexCRLF = rawEmail.indexOf('\r\n\r\n');
    const headerEndIndexLF = rawEmail.indexOf('\n\n');
    
    let headerEndIndex = headerEndIndexCRLF;
    if (headerEndIndex === -1 || (headerEndIndexLF !== -1 && headerEndIndexLF < headerEndIndex)) {
        headerEndIndex = headerEndIndexLF;
    }

    if (headerEndIndex === -1) {
        email.body = rawEmail;
        return email;
    }

    const rawHeaders = rawEmail.substring(0, headerEndIndex);
    const rawBody = rawEmail.substring(headerEndIndex).trim();

    // Parse Headers
    const unfoldedHeaders = rawHeaders.replace(/\r?\n[ \t]+/g, ' ');
    const headerLines = unfoldedHeaders.split(/\r?\n/);
    
    for (const line of headerLines) {
        const colonIdx = line.indexOf(':');
        if (colonIdx !== -1) {
            const key = line.substring(0, colonIdx).trim().toLowerCase();
            const value = line.substring(colonIdx + 1).trim();
            email.headers[key] = value;
            
            // Origin IP Extraction (Very rudimentary)
            if (key === 'received') {
                const ipMatch = value.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/);
                if (ipMatch && ipMatch[0] !== '127.0.0.1' && email.originIp === 'N/A') {
                    email.originIp = ipMatch[0];
                }
            }
            
            // Auth Results Extraction
            if (key === 'authentication-results') {
                const spfMatch = value.match(/spf=(pass|fail|softfail|neutral|none|temperror|permerror)/i);
                if (spfMatch) email.spf = spfMatch[1].toUpperCase();
                
                const dkimMatch = value.match(/dkim=(pass|fail|softfail|neutral|none|temperror|permerror)/i);
                if (dkimMatch) email.dkim = dkimMatch[1].toUpperCase();
                
                const dmarcMatch = value.match(/dmarc=(pass|fail|softfail|neutral|none|temperror|permerror)/i);
                if (dmarcMatch) email.dmarc = dmarcMatch[1].toUpperCase();
            }
            if (key === 'received-spf' && email.spf === 'NONE') {
                const spfMatch = value.match(/^(pass|fail|softfail|neutral|none|temperror|permerror)/i);
                if (spfMatch) email.spf = spfMatch[1].toUpperCase();
            }
        }
    }

    email.subject = decodeMimeWords(email.headers['subject'] || '(No Subject)');
    email.from = decodeMimeWords(email.headers['from'] || 'Unknown Sender');
    email.to = decodeMimeWords(email.headers['to'] || '');
    email.date = email.headers['date'] || '';

    // Body parsing
    const contentType = email.headers['content-type'] || '';
    if (contentType.includes('text/html')) {
        email.isHtml = true;
        email.body = rawBody;
    } else if (contentType.includes('multipart/')) {
        const boundaryMatch = contentType.match(/boundary="?([^";]+)"?/i);
        if (boundaryMatch) {
            const boundary = boundaryMatch[1];
            const parts = rawBody.split(`--${boundary}`);
            
            let htmlPart = null;
            let textPart = null;
            
            for (const part of parts) {
                // Ignore the boundary signature prefix/suffix
                if (part.trim() === '--' || part.trim() === '') continue;
                
                const partHeaderEnd = part.indexOf('\r\n\r\n') !== -1 ? part.indexOf('\r\n\r\n') : part.indexOf('\n\n');
                let partHeaders = '';
                let partBody = part;
                if (partHeaderEnd !== -1) {
                    partHeaders = part.substring(0, partHeaderEnd).toLowerCase();
                    partBody = part.substring(partHeaderEnd).trim();
                }
                
                // Check for attachments
                if (partHeaders.includes('content-disposition: attachment') || partHeaders.includes('name=')) {
                    let filename = 'unknown_file';
                    const nameMatch = partHeaders.match(/name="?([^";\r\n]+)"?/i) || partHeaders.match(/filename="?([^";\r\n]+)"?/i);
                    if (nameMatch) {
                        filename = decodeMimeWords(nameMatch[1]);
                    }
                    email.attachments.push({
                        filename,
                        size: partBody.length,
                        type: partHeaders.match(/content-type:\s*([^;\r\n]+)/i)?.[1] || 'application/octet-stream',
                        payload: partBody // Store base64 for download
                    });
                    continue;
                }
                
                if (partHeaders.includes('content-type: text/html')) {
                    htmlPart = part;
                } else if (partHeaders.includes('content-type: text/plain')) {
                    textPart = part;
                }
            }
            
            const selectedPart = htmlPart || textPart;
            if (selectedPart) {
                const partHeaderEnd = selectedPart.indexOf('\r\n\r\n') !== -1 ? selectedPart.indexOf('\r\n\r\n') : selectedPart.indexOf('\n\n');
                if (partHeaderEnd !== -1) {
                    email.body = selectedPart.substring(partHeaderEnd).trim();
                } else {
                    email.body = selectedPart;
                }
                email.isHtml = !!htmlPart;
            } else {
                email.body = "Raw multi-part:\n\n" + rawBody;
            }
        } else {
            email.body = rawBody;
        }
    } else {
        email.body = rawBody;
    }
    
    // Basic Quoted Printable Decode
    if (email.headers['content-transfer-encoding']?.toLowerCase() === 'quoted-printable' || rawBody.includes('=')) {
         try {
             email.body = email.body.replace(/=\r?\n/g, '').replace(/=([A-F0-9]{2})/g, function(match, hex) {
                 return String.fromCharCode(parseInt(hex, 16));
             });
         } catch(e) {}
    }

    return email;
}
