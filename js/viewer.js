import { formatDate, escapeHtml, stripHtmlWithStyles, formatBytes, showToast } from './utils.js';

let currentEmails = [];
let onEmailSelectCallback = null;

export function initViewer(emails, onSelect) {
    currentEmails = emails;
    onEmailSelectCallback = onSelect;
    
    document.getElementById('stat-total').textContent = emails.length;
    document.getElementById('inbox-count').textContent = emails.length;
    
    renderEmailList(emails);
}

export function renderEmailList(emails) {
    const listEl = document.getElementById('email-list');
    listEl.innerHTML = '';
    
    if (emails.length === 0) {
        listEl.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-secondary);">No emails found.</div>';
        return;
    }
    
    // Render first 500 max for performance in V1
    const displayEmails = emails.slice(0, 500);
    
    const fragment = document.createDocumentFragment();
    
    displayEmails.forEach(email => {
        const item = document.createElement('div');
        item.className = 'email-item';
        item.dataset.id = email.id;
        
        // Extract a short preview text smartly
        const plainTextPreview = email.isHtml ? stripHtmlWithStyles(email.body) : email.body;
        const preview = escapeHtml(plainTextPreview.substring(0, 100));
        
        // Naive name extraction from "Name <email@a.com>"
        const senderDisplay = escapeHtml(email.from.split('<')[0].replace(/"/g, '').trim()) || 'Unknown';
        
        item.innerHTML = `
            <div class="email-item-header">
                <span class="email-sender" title="${escapeHtml(email.from)}">${senderDisplay}</span>
                <span class="email-date">${formatDate(email.date)}</span>
            </div>
            <div class="email-subject">${escapeHtml(email.subject)}</div>
            <div class="email-preview">${preview}</div>
        `;
        
        item.addEventListener('click', () => {
            document.querySelectorAll('.email-item').forEach(el => el.classList.remove('selected'));
            item.classList.add('selected');
            if (onEmailSelectCallback) {
                onEmailSelectCallback(email);
            }
        });
        
        item.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            const ctx = document.getElementById('context-menu');
            ctx.classList.remove('hidden');
            ctx.style.left = e.pageX + 'px';
            ctx.style.top = e.pageY + 'px';
            
            // Set up click handlers for context menu
            document.getElementById('menu-tag-evidence').onclick = () => {
                ctx.classList.add('hidden');
                email.isEvidence = !email.isEvidence;
                if (email.isEvidence) {
                    item.classList.add('evidence');
                } else {
                    item.classList.remove('evidence');
                }
                
                // Fire custom event to update badge counts in app.js
                document.dispatchEvent(new CustomEvent('evidenceToggled'));
                showToast(email.isEvidence ? 'Tagged as Evidence' : 'Removed Evidence Tag', 'success');
            };
            document.getElementById('menu-extract-eml').onclick = () => {
                ctx.classList.add('hidden');
                document.querySelectorAll('.email-item').forEach(el => el.classList.remove('selected'));
                item.classList.add('selected');
                if (onEmailSelectCallback) onEmailSelectCallback(email);
                setTimeout(() => document.getElementById('btn-forensics')?.click(), 50);
            };
            document.getElementById('menu-copy-ip').onclick = () => {
                ctx.classList.add('hidden');
                navigator.clipboard.writeText(email.originIp || 'N/A');
                showToast('Copied Origin IP to clipboard', 'success');
            };
            document.getElementById('menu-copy-sender').onclick = () => {
                ctx.classList.add('hidden');
                navigator.clipboard.writeText(email.from);
                showToast('Copied Sender Address', 'success');
            };
        });
        
        // Render initial evidence state
        if (email.isEvidence) item.classList.add('evidence');
        
        fragment.appendChild(item);
    });
    
    listEl.appendChild(fragment);
    
    // Hide context menu on outside click
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#context-menu')) {
            document.getElementById('context-menu')?.classList.add('hidden');
        }
    });
}

export function renderEmailDetails(email) {
    document.getElementById('viewer-placeholder').classList.add('hidden');
    document.getElementById('viewer-content').classList.remove('hidden');
    
    document.getElementById('view-subject').textContent = email.subject;
    document.getElementById('view-from').textContent = email.from;
    document.getElementById('view-to').textContent = email.to;
    document.getElementById('view-date').textContent = formatDate(email.date);
    
    const ipEl = document.getElementById('view-ip');
    if (ipEl) {
        if (email.originIp && email.originIp !== 'N/A') {
            ipEl.innerHTML = `<a href="https://www.abuseipdb.com/check/${encodeURIComponent(email.originIp)}" target="_blank" class="osint-link" title="Check Threat Intel on AbuseIPDB">${escapeHtml(email.originIp)} <i data-lucide="external-link" style="width:12px;height:12px"></i></a>`;
        } else {
            ipEl.textContent = 'N/A';
        }
    }
    
    // Render Auth Badges
    const renderBadge = (id, label, value) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.className = 'auth-badge'; // reset
        el.textContent = `${label}: ${value}`;
        const valUpper = value.toUpperCase();
        if (valUpper === 'PASS') el.classList.add('pass');
        else if (valUpper === 'FAIL' || valUpper === 'PERMERROR' || valUpper === 'TEMPERROR') el.classList.add('fail');
        else if (valUpper === 'SOFTFAIL') el.classList.add('softfail');
    };
    renderBadge('badge-spf', 'SPF', email.spf || 'NONE');
    renderBadge('badge-dkim', 'DKIM', email.dkim || 'NONE');
    renderBadge('badge-dmarc', 'DMARC', email.dmarc || 'NONE');
    
    const bodyEl = document.getElementById('view-body');
    const safeBody = email.body.length > 500000 ? email.body.substring(0, 500000) + "\n\n... [CONTENT TRUNCATED FOR PERFORMANCE] ..." : email.body;
    
    if (email.isHtml) {
        // Render HTML securely inside an isolated iframe to prevent CSS leakage
        let cleanHtml = "";
        if (window.DOMPurify) {
            cleanHtml = DOMPurify.sanitize(safeBody);
        } else {
            cleanHtml = "<p>Error: DOMPurify not loaded.</p>";
        }
        
        // Add default styles inside the iframe so it looks like a document
        const iframeSrc = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 32px; margin: 0; background: #ffffff; color: #1f2937; line-height: 1.6; }
                    img { max-width: 100%; height: auto; border-radius: 4px; }
                    a { color: #2563eb; text-decoration: none; }
                    a:hover { text-decoration: underline; }
                </style>
            </head>
            <body>${cleanHtml}</body>
            </html>
        `;
        
        bodyEl.innerHTML = `
            <div style="display: flex; justify-content: center; padding: 24px; min-height: 100%;">
                <iframe srcdoc="${escapeHtml(iframeSrc)}" style="width: 100%; max-width: 850px; min-height: 800px; border: 1px solid rgba(255,255,255,0.05); border-radius: 12px; box-shadow: 0 20px 40px rgba(0,0,0,0.4); background: #fff;"></iframe>
            </div>
        `;
        
        // Reset padding since the iframe wrapper handles it
        bodyEl.style.padding = '0';
    } else {
        // Render plain text with line breaks
        bodyEl.style.padding = 'var(--spacing-xl)';
        
        let safeEscaped = escapeHtml(safeBody);
        
        // Search Highlighting
        const searchInput = document.getElementById('search-input');
        if (searchInput && searchInput.value.trim() !== '') {
            const query = searchInput.value.trim();
            // Simple regex highlighting for plain text
            try {
                const regex = new RegExp('(' + escapeHtml(query).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
                safeEscaped = safeEscaped.replace(regex, '<span class="highlight-search">$1</span>');
            } catch(e) {}
        }
        
        bodyEl.innerHTML = `<pre style="white-space: pre-wrap; font-family: inherit;">${safeEscaped}</pre>`;
    }
    
    // Extracted URLs (Defanged)
    const urlsArea = document.getElementById('view-urls');
    const urlsList = document.getElementById('urls-list');
    if (urlsArea && urlsList) {
        urlsList.innerHTML = '';
        // Extract URLs via Regex
        const urlRegex = /(?:https?|ftp):\/\/[^\s"'<>]+/gi;
        const matches = email.body.match(urlRegex);
        
        if (matches && matches.length > 0) {
            // Deduplicate
            const uniqueUrls = [...new Set(matches)];
            uniqueUrls.forEach(url => {
                // Defang
                const defanged = url.replace(/http/gi, 'hxxp').replace(/\./g, '[.]');
                const div = document.createElement('div');
                div.textContent = defanged;
                div.style.padding = '4px 8px';
                div.style.background = 'rgba(0,0,0,0.3)';
                div.style.borderRadius = '4px';
                urlsList.appendChild(div);
            });
            urlsArea.classList.remove('hidden');
        } else {
            urlsArea.classList.add('hidden');
        }
    }
    
    // Wire up Extract Raw button
    const btnForensics = document.getElementById('btn-forensics');
    btnForensics.onclick = () => {
        const blob = new Blob([email.raw], { type: 'message/rfc822' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        // Use subject for filename or fallback to ID
        const safeSubject = (email.subject || email.id).replace(/[^a-z0-9]/gi, '_').substring(0, 30);
        a.download = `evidence_${safeSubject}.eml`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Evidence extracted to ' + a.download, 'success');
    };
    
    // Wire up Inspect Source button
    const btnInspect = document.getElementById('btn-inspect-mime');
    if (btnInspect) {
        btnInspect.onclick = () => {
            const modal = document.getElementById('mime-modal');
            const pre = document.getElementById('mime-content');
            
            // Basic syntax highlighting for headers vs body
            let rawStr = escapeHtml(email.raw);
            rawStr = rawStr.replace(/^(.*?): (.*)$/gm, '<strong style="color: #61afef;">$1:</strong> <span style="color: #98c379;">$2</span>');
            
            pre.innerHTML = rawStr;
            modal.classList.remove('hidden');
        };
    }
    document.getElementById('btn-close-mime')?.addEventListener('click', () => {
        document.getElementById('mime-modal').classList.add('hidden');
    });
    
    // Wire up new Quick Action Buttons
    const btnTag = document.getElementById('btn-view-tag');
    if (btnTag) {
        btnTag.innerHTML = email.isEvidence ? `<i data-lucide="bookmark-minus"></i> UNTAG_EVIDENCE` : `<i data-lucide="bookmark"></i> TAG_EVIDENCE`;
        if (window.lucide) lucide.createIcons({ root: btnTag });
        
        btnTag.onclick = () => {
            email.isEvidence = !email.isEvidence;
            const listItem = document.querySelector(`.email-item[data-id="${email.id}"]`);
            if (listItem) {
                if (email.isEvidence) listItem.classList.add('evidence');
                else listItem.classList.remove('evidence');
            }
            document.dispatchEvent(new CustomEvent('evidenceToggled'));
            showToast(email.isEvidence ? 'Tagged as Evidence' : 'Removed Evidence Tag', 'success');
            
            btnTag.innerHTML = email.isEvidence ? `<i data-lucide="bookmark-minus"></i> UNTAG_EVIDENCE` : `<i data-lucide="bookmark"></i> TAG_EVIDENCE`;
            if (window.lucide) lucide.createIcons({ root: btnTag });
        };
    }
    
    const btnCopyIp = document.getElementById('btn-view-copy-ip');
    if (btnCopyIp) {
        btnCopyIp.onclick = () => {
            if (!email.originIp) {
                showToast('No Origin IP found for this record', 'error');
                return;
            }
            navigator.clipboard.writeText(email.originIp);
            showToast('Copied Origin IP to clipboard', 'success');
        };
    }
    
    const btnCopySender = document.getElementById('btn-view-copy-sender');
    if (btnCopySender) {
        btnCopySender.onclick = () => {
            navigator.clipboard.writeText(email.from);
            showToast('Copied Sender Address', 'success');
        };
    }
    
    const btnFindRelated = document.getElementById('btn-view-find-related');
    if (btnFindRelated) {
        btnFindRelated.onclick = () => {
            const searchInput = document.getElementById('search-input');
            if (searchInput) {
                const rawEmailMatch = email.from.match(/<([^>]+)>/);
                const queryEmail = rawEmailMatch ? rawEmailMatch[1] : email.from;
                searchInput.value = `from:${queryEmail}`;
                searchInput.dispatchEvent(new Event('input', { bubbles: true }));
                showToast(`Finding related emails from ${queryEmail}`, 'success');
            }
        };
    }
    
    const btnCopySubject = document.getElementById('btn-view-copy-subject');
    if (btnCopySubject) {
        btnCopySubject.onclick = () => {
            navigator.clipboard.writeText(email.subject);
            showToast('Copied Subject', 'success');
        };
    }
    
    const btnPrint = document.getElementById('btn-view-print');
    if (btnPrint) {
        btnPrint.onclick = () => {
            window.print();
        };
    }

    // Render attachments
    const attachmentsArea = document.getElementById('view-attachments');
    const attachmentsList = document.getElementById('attachments-list');
    
    if (email.attachments && email.attachments.length > 0) {
        attachmentsArea.classList.remove('hidden');
        attachmentsList.innerHTML = ''; // Clear existing
        
        let imageGalleryHtml = '';
        let hasImages = false;
        
        email.attachments.forEach((att, index) => {
            // Render Inline Image Previews
            if (att.type.startsWith('image/') && att.payload) {
                hasImages = true;
                const cleanB64 = att.payload.replace(/[\r\n\s]/g, '');
                const imgSrc = `data:${att.type};base64,${cleanB64}`;
                imageGalleryHtml += `<img src="${imgSrc}" class="gallery-image" title="${escapeHtml(att.filename)}" onclick="const w = window.open(''); w.document.write('<img src=\\'${imgSrc}\\' style=\\'max-width:100%;\\'>');">`;
            }
            
            const item = document.createElement('div');
            item.className = 'attachment-item';
            item.style.cursor = 'pointer';
            item.title = "Click to extract payload";
            item.innerHTML = `
                <i data-lucide="file"></i>
                <div class="attachment-info">
                    <span class="attachment-name mono">${escapeHtml(att.filename)}</span>
                    <span class="attachment-size mono text-sm">${formatBytes(att.size)}</span>
                    <span class="attachment-hash mono text-sm" style="color: var(--accent-primary); font-size: 0.65rem;" id="hash-${email.id}-${index}">Calculating Hash...</span>
                </div>
            `;
            
            // Calculate SHA-256 Async
            if (att.payload && window.crypto && crypto.subtle) {
                setTimeout(async () => {
                    try {
                        const cleanB64 = att.payload.replace(/[\r\n\s]/g, '');
                        const byteChars = atob(cleanB64);
                        const byteNumbers = new Array(byteChars.length);
                        for (let i = 0; i < byteChars.length; i++) byteNumbers[i] = byteChars.charCodeAt(i);
                        const byteArray = new Uint8Array(byteNumbers);
                        const hashBuffer = await crypto.subtle.digest('SHA-256', byteArray);
                        const hashArray = Array.from(new Uint8Array(hashBuffer));
                        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
                        const hashEl = document.getElementById(`hash-${email.id}-${index}`);
                        if (hashEl) hashEl.textContent = `SHA256: ${hashHex}`;
                    } catch (e) {
                        const hashEl = document.getElementById(`hash-${email.id}-${index}`);
                        if (hashEl) hashEl.textContent = 'Hash Failed';
                    }
                }, 50);
            } else {
                const hashEl = document.getElementById(`hash-${email.id}-${index}`);
                if (hashEl) hashEl.textContent = 'Hash Unavailable';
            }
            
            item.addEventListener('click', () => {
                if (!att.payload) {
                    showToast('Attachment payload not found.', 'error');
                    return;
                }
                
                try {
                    const cleanB64 = att.payload.replace(/[\r\n\s]/g, '');
                    const byteChars = atob(cleanB64);
                    const byteNumbers = new Array(byteChars.length);
                    for (let i = 0; i < byteChars.length; i++) {
                        byteNumbers[i] = byteChars.charCodeAt(i);
                    }
                    const byteArray = new Uint8Array(byteNumbers);
                    const blob = new Blob([byteArray], {type: att.type});
                    
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = att.filename;
                    a.click();
                    URL.revokeObjectURL(url);
                    showToast('Payload extracted successfully', 'success');
                } catch(e) {
                    console.error("Payload extraction failed", e);
                    showToast('Failed to extract payload: ' + e.message, 'error');
                }
            });
            
            attachmentsList.appendChild(item);
        });
        
        // Append image gallery if images exist
        if (hasImages) {
            const gallery = document.createElement('div');
            gallery.className = 'image-gallery';
            gallery.innerHTML = imageGalleryHtml;
            attachmentsList.appendChild(gallery);
        }
        
        if (window.lucide) lucide.createIcons({ root: attachmentsArea });
    } else {
        attachmentsArea.classList.add('hidden');
        attachmentsList.innerHTML = '';
    }
}
