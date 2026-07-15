export function formatBytes(bytes, decimals = 2) {
    if (!+bytes) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return String(unsafe)
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

export function formatDate(dateString) {
    if (!dateString) return '';
    try {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        }).format(date);
    } catch (e) {
        return dateString;
    }
}

export function stripHtmlWithStyles(html) {
    if (!html) return '';
    // Remove styles and scripts entirely
    let clean = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');
    clean = clean.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
    // Remove remaining HTML tags
    clean = clean.replace(/<[^>]*>?/gm, ' ');
    // Decode common entities and normalize whitespace
    clean = clean.replace(/&nbsp;/g, ' ')
                 .replace(/&amp;/g, '&')
                 .replace(/&lt;/g, '<')
                 .replace(/&gt;/g, '>')
                 .replace(/&quot;/g, '"')
                 .replace(/&#039;/g, "'");
    return clean.replace(/\s+/g, ' ').trim();
}

export function decodeMimeWords(str) {
    if (!str) return '';
    // Match =?charset?encoding?encoded-text?=
    return str.replace(/=\?([^?]+)\?([BQbq])\?([^?]+)\?=/g, (match, charset, encoding, text) => {
        try {
            if (encoding.toUpperCase() === 'B') {
                return decodeURIComponent(escape(atob(text)));
            } else if (encoding.toUpperCase() === 'Q') {
                let qText = text.replace(/_/g, ' ').replace(/=([A-F0-9]{2})/gi, (m, hex) => {
                    return String.fromCharCode(parseInt(hex, 16));
                });
                // Naive UTF-8 decode
                try {
                    return decodeURIComponent(escape(qText));
                } catch (e) {
                    return qText;
                }
            }
        } catch (e) {
            return match; // return original if decoding fails
        }
        return match;
    });
}

export function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Add icon based on type
    const icon = type === 'success' ? 'check-circle' : (type === 'error' ? 'alert-circle' : 'info');
    toast.innerHTML = `<i data-lucide="${icon}"></i> <span>${escapeHtml(message)}</span>`;
    
    container.appendChild(toast);
    if (window.lucide) lucide.createIcons({ root: toast });
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.add('fade-out');
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3000);
}
