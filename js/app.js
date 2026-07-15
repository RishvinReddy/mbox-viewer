import { parseMbox } from './parser.js';
import { parseEmail } from './mime.js';
import { initViewer, renderEmailDetails, renderEmailList } from './viewer.js';
import { filterEmails } from './search.js';

let emailsData = [];

document.addEventListener('DOMContentLoaded', () => {
    if (window.lucide) {
        lucide.createIcons();
    }
    
    const dropZone = document.getElementById('upload-zone');
    const fileInput = document.getElementById('file-input');
    const searchInput = document.getElementById('search-input');
    const themeToggle = document.getElementById('btn-theme-toggle');
    
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('theme-dark');
    });

    dropZone.addEventListener('click', () => fileInput.click());
    
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });
    
    dropZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            handleFile(e.dataTransfer.files[0]);
        }
    });
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length) {
            handleFile(e.target.files[0]);
        }
    });
    
    // Attachment and Evidence Filters
    let filterAttachments = false;
    let filterEvidenceOnly = false;
    const btnFilterAttach = document.getElementById('btn-filter-attach');
    const btnFilterAll = document.getElementById('filter-all');
    const btnFilterEvidence = document.getElementById('filter-evidence');
    
    btnFilterAll?.addEventListener('click', (e) => {
        e.preventDefault();
        filterEvidenceOnly = false;
        btnFilterAll.classList.add('active');
        btnFilterEvidence?.classList.remove('active');
        updateFilters();
    });
    
    btnFilterEvidence?.addEventListener('click', (e) => {
        e.preventDefault();
        filterEvidenceOnly = true;
        btnFilterEvidence.classList.add('active');
        btnFilterAll?.classList.remove('active');
        updateFilters();
    });

    const updateFilters = () => {
        const query = searchInput.value.trim();
        let filtered = filterEmails(emailsData, query);
        if (filterAttachments) {
            filtered = filtered.filter(e => e.attachments.length > 0);
        }
        if (filterEvidenceOnly) {
            filtered = filtered.filter(e => e.isEvidence);
        }
        renderEmailList(filtered);
    };
    
    document.addEventListener('evidenceToggled', () => {
        const evCount = emailsData.filter(e => e.isEvidence).length;
        const evBadge = document.getElementById('evidence-count');
        if (evBadge) evBadge.textContent = evCount;
        if (filterEvidenceOnly) updateFilters();
    });

    btnFilterAttach?.addEventListener('click', () => {
        filterAttachments = !filterAttachments;
        btnFilterAttach.style.color = filterAttachments ? 'var(--accent-primary)' : 'var(--text-secondary)';
        updateFilters();
    });

    let debounceTimer;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(updateFilters, 300);
    });
    
    document.getElementById('btn-forensics')?.addEventListener('click', () => {
        alert("Forensics mode is active in the background. Check your browser's developer console for the raw headers, MIME structure, and extracted data of this email.");
    });
    
    // Timeline Sorting
    let sortDesc = true;
    document.getElementById('btn-sort')?.addEventListener('click', () => {
        sortDesc = !sortDesc;
        emailsData.sort((a, b) => {
            const dateA = new Date(a.date).getTime() || 0;
            const dateB = new Date(b.date).getTime() || 0;
            return sortDesc ? dateB - dateA : dateA - dateB;
        });
        // Respect current search query
        updateFilters();
        
        // Visual feedback
        const icon = document.querySelector('#btn-sort i');
        if (icon) {
            icon.setAttribute('data-lucide', sortDesc ? 'arrow-down-narrow-wide' : 'arrow-up-narrow-wide');
            if (window.lucide) lucide.createIcons({root: icon.parentElement});
        }
    });

    // Chart.js Analytics Dashboard
    let chartsInitialized = false;
    document.getElementById('btn-show-analytics')?.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('analytics-modal').classList.remove('hidden');
        if (!chartsInitialized && window.Chart && emailsData.length > 0) {
            initCharts();
            chartsInitialized = true;
        }
    });
    
    document.getElementById('btn-close-modal')?.addEventListener('click', () => {
        document.getElementById('analytics-modal').classList.add('hidden');
    });

    function initCharts() {
        Chart.defaults.color = '#a1a1aa';
        Chart.defaults.font.family = "'Outfit', sans-serif";
        
        // Timeline Chart
        const dates = {};
        emailsData.forEach(e => {
            if (!e.date) return;
            const d = new Date(e.date).toLocaleDateString();
            dates[d] = (dates[d] || 0) + 1;
        });
        const timelineCtx = document.getElementById('chart-timeline').getContext('2d');
        new Chart(timelineCtx, {
            type: 'bar',
            data: {
                labels: Object.keys(dates).slice(0, 15), // Last 15 days roughly
                datasets: [{
                    label: 'Emails',
                    data: Object.values(dates).slice(0, 15),
                    backgroundColor: '#0055ff',
                    borderRadius: 4
                }]
            },
            options: { responsive: true, plugins: { title: { display: true, text: 'Activity Timeline' } } }
        });

        // Top Senders Chart
        const senders = {};
        emailsData.forEach(e => {
            const s = e.from.split('<')[0].replace(/"/g, '').trim() || 'Unknown';
            senders[s] = (senders[s] || 0) + 1;
        });
        const sortedSenders = Object.entries(senders).sort((a,b) => b[1]-a[1]).slice(0,5);
        const sendersCtx = document.getElementById('chart-senders').getContext('2d');
        new Chart(sendersCtx, {
            type: 'doughnut',
            data: {
                labels: sortedSenders.map(x => x[0]),
                datasets: [{
                    data: sortedSenders.map(x => x[1]),
                    backgroundColor: ['#00f0ff', '#f43f5e', '#fbbf24', '#10b981', '#334155'],
                    borderWidth: 0
                }]
            },
            options: { responsive: true, plugins: { title: { display: true, text: 'Top 5 Senders' } } }
        });
        
        // Auth Health Chart
        let authPass = 0, authFail = 0, authNone = 0;
        emailsData.forEach(e => {
            if (e.spf === 'PASS' || e.dkim === 'PASS') authPass++;
            else if (e.spf === 'FAIL' || e.dkim === 'FAIL' || e.spf === 'SOFTFAIL' || e.dkim === 'SOFTFAIL') authFail++;
            else authNone++;
        });
        const authCtx = document.getElementById('chart-auth').getContext('2d');
        new Chart(authCtx, {
            type: 'doughnut',
            data: {
                labels: ['Pass', 'Fail/Softfail', 'None/Unknown'],
                datasets: [{
                    data: [authPass, authFail, authNone],
                    backgroundColor: ['#10b981', '#f43f5e', '#334155'],
                    borderWidth: 0
                }]
            },
            options: { responsive: true, plugins: { title: { display: true, text: 'Auth Health (SPF/DKIM)' } } }
        });

        // Attachment Threat Vectors Chart
        const extCounts = {};
        emailsData.forEach(e => {
            e.attachments.forEach(att => {
                const parts = att.filename.split('.');
                const ext = parts.length > 1 ? '.' + parts.pop().toLowerCase() : 'unknown';
                extCounts[ext] = (extCounts[ext] || 0) + 1;
            });
        });
        const sortedExts = Object.entries(extCounts).sort((a,b) => b[1]-a[1]).slice(0,6);
        const attachCtx = document.getElementById('chart-attachments').getContext('2d');
        new Chart(attachCtx, {
            type: 'bar',
            data: {
                labels: sortedExts.map(x => x[0]),
                datasets: [{
                    label: 'Count',
                    data: sortedExts.map(x => x[1]),
                    backgroundColor: '#8b5cf6',
                    borderRadius: 4
                }]
            },
            options: { responsive: true, plugins: { title: { display: true, text: 'Attachment Threat Vectors' } } }
        });
        
        // Day of Week Chart
        const dowCounts = { 'Sun': 0, 'Mon': 0, 'Tue': 0, 'Wed': 0, 'Thu': 0, 'Fri': 0, 'Sat': 0 };
        const dowLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        emailsData.forEach(e => {
            if (e.date) {
                const d = new Date(e.date);
                dowCounts[dowLabels[d.getDay()]]++;
            }
        });
        const dowCtx = document.getElementById('chart-dow').getContext('2d');
        new Chart(dowCtx, {
            type: 'radar',
            data: {
                labels: dowLabels,
                datasets: [{
                    label: 'Email Volume',
                    data: dowLabels.map(day => dowCounts[day]),
                    backgroundColor: 'rgba(0, 240, 255, 0.2)',
                    borderColor: '#00f0ff',
                    pointBackgroundColor: '#00f0ff'
                }]
            },
            options: { responsive: true, plugins: { title: { display: true, text: 'Operation Schedule (Day of Week)' } } }
        });

        // Top Origin Domains Chart
        const originDomains = {};
        emailsData.forEach(e => {
            const senderMatch = (e.from || '').match(/@([a-zA-Z0-9.-]+)/);
            if (senderMatch) {
                const domain = senderMatch[1].toLowerCase();
                originDomains[domain] = (originDomains[domain] || 0) + 1;
            }
        });
        const sortedDomains = Object.entries(originDomains).sort((a,b) => b[1]-a[1]).slice(0,6);
        const domCtx = document.getElementById('chart-domains').getContext('2d');
        new Chart(domCtx, {
            type: 'bar',
            data: {
                labels: sortedDomains.map(x => x[0]),
                datasets: [{
                    label: 'Emails',
                    data: sortedDomains.map(x => x[1]),
                    backgroundColor: '#10b981',
                    borderRadius: 4
                }]
            },
            options: { responsive: true, plugins: { title: { display: true, text: 'Top Origin Domains' } }, indexAxis: 'y' }
        });
        
        // Communication Network Graph (vis-network)
        if (window.vis && document.getElementById('network-graph')) {
            const nodes = new vis.DataSet();
            const edges = new vis.DataSet();
            
            const actors = new Set();
            const domainCounts = {};
            emailsData.forEach(e => {
                const sender = e.from.split('<')[0].replace(/"/g, '').trim() || 'Unknown';
                const recipient = (e.to || '').split('<')[0].replace(/"/g, '').trim() || 'Unknown';
                actors.add(sender);
                actors.add(recipient);
                
                const recMatch = (e.to || '').match(/@([a-zA-Z0-9.-]+)/);
                if (recMatch) {
                    const domain = recMatch[1].toLowerCase();
                    domainCounts[domain] = (domainCounts[domain] || 0) + 1;
                }
            });
            
            let internalDomain = '';
            let maxCount = 0;
            Object.entries(domainCounts).forEach(([domain, count]) => {
                if (count > maxCount) {
                    maxCount = count;
                    internalDomain = domain;
                }
            });
            
            const actorIds = Array.from(actors);
            actorIds.forEach((actor, i) => {
                const isInternal = internalDomain && actor.toLowerCase().includes(internalDomain);
                const bgColor = isInternal ? '#00f0ff' : '#2d2d30';
                const textColor = isInternal ? '#000000' : '#a1a1aa';
                nodes.add({ 
                    id: i, 
                    label: actor, 
                    shape: 'dot', 
                    size: isInternal ? 18 : 12, 
                    color: { background: bgColor, border: isInternal ? '#fff' : '#a1a1aa' }, 
                    font: { color: textColor, size: 12 } 
                });
            });
            
            const connectionCounts = {};
            emailsData.forEach(e => {
                const sender = e.from.split('<')[0].replace(/"/g, '').trim() || 'Unknown';
                const recipient = (e.to || '').split('<')[0].replace(/"/g, '').trim() || 'Unknown';
                
                const fromId = actorIds.indexOf(sender);
                const toId = actorIds.indexOf(recipient);
                
                if (fromId !== -1 && toId !== -1 && fromId !== toId) {
                    const key = `${Math.min(fromId, toId)}-${Math.max(fromId, toId)}`;
                    connectionCounts[key] = (connectionCounts[key] || 0) + 1;
                }
            });
            
            Object.entries(connectionCounts).forEach(([key, count]) => {
                const [from, to] = key.split('-');
                edges.add({
                    from: parseInt(from),
                    to: parseInt(to),
                    value: count,
                    color: { color: 'rgba(255,255,255,0.1)' }
                });
            });
            
            const container = document.getElementById('network-graph');
            const data = { nodes, edges };
            const options = {
                physics: { enabled: true, barnesHut: { gravitationalConstant: -2000, centralGravity: 0.3, springLength: 95 } },
                edges: { smooth: { type: 'continuous' } }
            };
            const network = new vis.Network(container, data, options);
            
            let physicsEnabled = true;
            const btnPhysics = document.getElementById('btn-toggle-physics');
            if (btnPhysics) {
                btnPhysics.addEventListener('click', () => {
                    physicsEnabled = !physicsEnabled;
                    network.setOptions({ physics: { enabled: physicsEnabled } });
                    btnPhysics.innerHTML = physicsEnabled ? '<i data-lucide="pause"></i> FREEZE PHYSICS' : '<i data-lucide="play"></i> ENABLE PHYSICS';
                    if (window.lucide) lucide.createIcons({root: btnPhysics});
                });
            }
        }
    }

    // Resizable Panels
    initResizers();

    // Export to CSV
    document.getElementById('btn-export-csv')?.addEventListener('click', () => {
        if (!emailsData || emailsData.length === 0) {
            alert('No records to export.');
            return;
        }
        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "ID,Date,Origin_IP,From,To,Subject,Has_Attachments\n";
        
        emailsData.forEach(e => {
            const row = [
                e.id,
                `"${e.date.replace(/"/g, '""')}"`,
                e.originIp,
                `"${e.from.replace(/"/g, '""')}"`,
                `"${e.to.replace(/"/g, '""')}"`,
                `"${e.subject.replace(/"/g, '""')}"`,
                e.attachments.length > 0 ? 'Yes' : 'No'
            ].join(',');
            csvContent += row + "\n";
        });
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "forensics_index_export.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });
});

async function handleFile(file) {
    if (!file.name.endsWith('.mbox') && !file.name.endsWith('.txt')) {
        alert("Please upload an .mbox or .txt file.");
        return;
    }
    document.getElementById('landing-screen').classList.remove('active');
    document.getElementById('viewer-screen').classList.add('active');
    
    // Inject skeleton loaders
    const emailList = document.getElementById('email-list');
    emailList.innerHTML = Array(8).fill(`
        <div class="skeleton-item">
            <div class="sk-header">
                <div class="skeleton-box sk-sender"></div>
                <div class="skeleton-box sk-date"></div>
            </div>
            <div class="skeleton-box sk-subject"></div>
            <div class="skeleton-box sk-preview-1"></div>
            <div class="skeleton-box sk-preview-2"></div>
        </div>
    `).join('');
    
    // Let browser render the skeletons before locking main thread
    await new Promise(resolve => setTimeout(resolve, 50));
    
    try {
        // Run hash calculation safely in background without blocking parsing
        setTimeout(async () => {
            try {
                if (window.crypto && window.crypto.subtle) {
                    const buffer = await file.arrayBuffer();
                    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
                    const hashArray = Array.from(new Uint8Array(hashBuffer));
                    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
                    const hashEl = document.getElementById('file-hash');
                    if (hashEl) hashEl.textContent = hashHex;
                } else {
                    const hashEl = document.getElementById('file-hash');
                    if (hashEl) hashEl.textContent = 'UNSECURE_CONTEXT (No WebCrypto)';
                }
            } catch (e) {
                console.warn("Hashing failed or file too large for RAM:", e);
                const hashEl = document.getElementById('file-hash');
                if (hashEl) hashEl.textContent = 'HASH_FAILED';
            }
        }, 100);

        const rawEmails = await parseMbox(file);
        
        emailsData = rawEmails.map(raw => parseEmail(raw));
        
        // Update Sidebar Stats
        const statTotal = document.getElementById('stat-total');
        if (statTotal) statTotal.textContent = emailsData.length;
        
        const actorsSet = new Set();
        let totalAttachments = 0;
        let minDate = new Date(8640000000000000);
        let maxDate = new Date(-8640000000000000);
        
        emailsData.forEach(e => {
            const sender = e.from.split('<')[0].replace(/"/g, '').trim() || 'Unknown';
            const recipient = (e.to || '').split('<')[0].replace(/"/g, '').trim() || 'Unknown';
            actorsSet.add(sender);
            actorsSet.add(recipient);
            
            totalAttachments += e.attachments.length;
            
            if (e.date) {
                const d = new Date(e.date);
                if (d < minDate) minDate = d;
                if (d > maxDate) maxDate = d;
            }
        });
        
        const statActors = document.getElementById('stat-actors');
        if (statActors) statActors.textContent = actorsSet.size;
        
        const statAttachments = document.getElementById('stat-attachments');
        if (statAttachments) statAttachments.textContent = totalAttachments;
        
        const statDates = document.getElementById('stat-dates');
        if (statDates) {
            if (emailsData.length === 0 || minDate.getTime() === 8640000000000000) {
                statDates.textContent = 'N/A';
            } else {
                statDates.textContent = `${minDate.toLocaleDateString()} - ${maxDate.toLocaleDateString()}`;
            }
        }

        
        initViewer(emailsData, (selectedEmail) => {
            renderEmailDetails(selectedEmail);
            console.groupCollapsed(`Forensics: ${selectedEmail.subject}`);
            console.log("ID:", selectedEmail.id);
            console.log("Headers:", selectedEmail.headers);
            console.log("Raw Envelope:", selectedEmail.raw);
            console.groupEnd();
        });
        
    } catch (error) {
        console.error(error);
        alert("Error parsing MBOX file: " + error.message);
        document.getElementById('upload-loader').classList.add('hidden');
        document.getElementById('upload-content').classList.remove('hidden');
    }
}
