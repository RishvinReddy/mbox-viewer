<div align="center">

<br/>

```
 ██████╗     ███╗   ███╗██████╗  ██████╗ ██╗  ██╗    ██╗   ██╗██╗███████╗██╗    ██╗███████╗██████╗ 
 ██╔══██╗    ████╗ ████║██╔══██╗██╔═══██╗╚██╗██╔╝    ██║   ██║██║██╔════╝██║    ██║██╔════╝██╔══██╗
 ██████╔╝    ██╔████╔██║██████╔╝██║   ██║ ╚███╔╝     ██║   ██║██║█████╗  ██║ █╗ ██║█████╗  ██████╔╝
 ██╔══██╗    ██║╚██╔╝██║██╔══██╗██║   ██║ ██╔██╗     ╚██╗ ██╔╝██║██╔══╝  ██║███╗██║██╔══╝  ██╔══██╗
 ██║  ██║    ██║ ╚═╝ ██║██████╔╝╚██████╔╝██╔╝ ██╗     ╚████╔╝ ██║███████╗╚███╔███╔╝███████╗██║  ██║
 ╚═╝  ╚═╝    ╚═╝     ╚═╝╚═════╝  ╚═════╝ ╚═╝  ╚═╝      ╚═══╝  ╚═╝╚══════╝ ╚══╝╚══╝ ╚══════╝╚═╝  ╚═╝
```

<br/>

**Privacy-first email archive analysis and digital forensics platform**

<br/>

[![MIT License](https://img.shields.io/badge/License-MIT-00e5ff?style=for-the-badge&logoColor=white)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com)

<br/>

[![Live Demo](https://img.shields.io/badge/▶_LAUNCH_APP-00e5ff?style=for-the-badge&logoColor=black)](https://mbox-viewer.vercel.app)
[![Portfolio](https://img.shields.io/badge/By_Rishvin_Reddy-rishvinreddy.vercel.app-00e5ff?style=for-the-badge&logoColor=black)](https://rishvinreddy.vercel.app)

<br/>

</div>

---

<br/>

## `>_ What is MBOX Viewer?`

MBOX Viewer is a **local-first, browser-native forensics workstation** for opening, exploring, searching, analyzing, and investigating MBOX email archives — entirely in the browser.

> **Your emails never leave your device.** All parsing, indexing, search, and analysis run locally via Web Workers and IndexedDB.

The application pairs the usability of a modern email client with deep technical capabilities designed for email analysis and digital-forensics workflows.

<br/>

<div align="center">
  <img src="public/screenshots/01-landing.png" alt="MBOX Viewer - Landing Page" width="100%" />
</div>

<br/>

---

## `>_ Key Principles`

<br/>

<table>
<tr>
<td width="25%" align="center">

**🔒 Privacy First**

Mailbox data stays on your device. Nothing is uploaded to any server.

</td>
<td width="25%" align="center">

**⚡ Local Processing**

Parsing, indexing, search, and analysis happen entirely in the browser.

</td>
<td width="25%" align="center">

**📊 Progressive Analysis**

Large archives stream progressively — discover emails while parsing continues.

</td>
<td width="25%" align="center">

**🔍 Forensic Transparency**

Full access to raw headers, routing, auth results, and RFC822 source.

</td>
</tr>
</table>

<br/>

---

## `>_ Features`

<br/>

<details>
<summary><strong>📧 Email Viewer</strong></summary>
<br/>

| Feature | Status |
|---|---|
| Gmail-style email reading | ✅ |
| HTML email rendering | ✅ |
| Plain-text fallback | ✅ |
| Sender / Recipient / CC / BCC | ✅ |
| Date & subject reconstruction | ✅ |
| Attachment viewer | ✅ |
| Thread information | ✅ |
| Safe sandboxed HTML | ✅ |
| Remote content blocking | ✅ |

</details>

<details>
<summary><strong>⚙️ MBOX Processing Engine</strong></summary>
<br/>

| Feature | Status |
|---|---|
| MBOX archive parsing | ✅ |
| Web Worker architecture | ✅ |
| Progressive / streaming parse | ✅ |
| Chunk-based large-file reading | ✅ |
| IndexedDB persistence | ✅ |
| MIME message parsing | ✅ |
| Malformed-message recovery | ✅ |
| Parser diagnostics | ✅ |

</details>

<details>
<summary><strong>🔎 Search</strong></summary>
<br/>

Search across sender, recipient, subject, body, date, domain, attachment, and message metadata.

```text
from:user@example.com
to:user@example.com
subject:invoice
has:attachment
after:2026-01-01
before:2026-07-01
domain:example.com
```

</details>

<br/>

---

## `>_ Email Investigation`

The viewer provides **four levels of inspection** for every message:

<br/>

```
┌─────────────────────────────────────────────────────────────────┐
│                       EMAIL INVESTIGATION                       │
├───────────┬───────────┬───────────────────┬─────────────────────┤
│  MESSAGE  │  DETAILS  │     HEADERS       │       SOURCE        │
│           │           │                   │                     │
│ Rendered  │ Technical │ Categorized       │ Raw MBOX envelope   │
│ email     │ forensic  │ header access:    │ + RFC822 source     │
│ content   │ metadata  │ Auth · Delivery   │ for technical       │
│           │           │ MIME · Gmail      │ inspection          │
└───────────┴───────────┴───────────────────┴─────────────────────┘
```

<br/>

<div align="center">
  <img src="public/screenshots/02-reader.png" alt="Email Reader and Message Inspection" width="100%" />
</div>

<br/>

---

## `>_ Digital Forensics`

<br/>

<table>
<tr>
<td width="50%">

**Email Intelligence**
- MBOX envelope inspection
- RFC822 header analysis
- Message-ID analysis
- Received-header chain reconstruction
- Email routing path analysis
- Gmail metadata extraction

</td>
<td width="50%">

**Authentication**
- SPF result extraction
- DKIM result extraction
- DMARC result extraction
- ARC metadata analysis
- Identity mismatch detection

</td>
</tr>
<tr>
<td width="50%">

**Artifacts**
- Attachment hashing (SHA-256)
- IOC extraction
- Domain analysis
- URL analysis
- Timeline reconstruction

</td>
<td width="50%">

**Investigation**
- Evidence tagging
- Findings log
- Investigation notes
- Cross-email correlation
- Evidence Manifest export

</td>
</tr>
</table>

> ⚠️ Forensic information should be independently validated before use in legal, regulatory, or other high-stakes proceedings.

<br/>

---

## `>_ Analysis Workspace`

<br/>

```
ANALYSIS WORKSPACE
│
├── 📊 Overview            — Dataset summary and anomaly alerts
├── 📡 Communication       — Sender/recipient activity graphs
├── 🕐 Timeline            — Chronological message visualization
├── 🔗 Relationships       — Actor relationship mapping
├── 🌐 Domains             — Domain intelligence and frequency
├── 📎 Attachments         — File inventory and hash analysis
├── 🛡️  Authentication      — SPF · DKIM · DMARC · ARC
├── ⚠️  Anomalies           — Header mismatches, routing flags
├── 🔍 Indicators          — IOC extraction and pattern matching
├── 💬 Threads             — Thread reconstruction
├── 🔗 Link Analysis       — URL extraction and risk signals
└── ⚖️  Compare             — Cross-email comparison
```

<br/>

### `>_ Forensic Intelligence & Visualizations`

<br/>

<table>
  <tr>
    <td width="50%" align="center">
      <strong>📡 Communication & Actor Networks</strong><br/><br/>
      <img src="public/screenshots/03-relationships.png" alt="Communication Analysis" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>🌐 Domain Traffic & Provider Volume</strong><br/><br/>
      <img src="public/screenshots/06-domain-analysis.png" alt="Domain Analysis" width="100%" />
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <br/>
      <strong>🔗 Link Analysis & Threat Indicators (IOCs)</strong><br/><br/>
      <img src="public/screenshots/05-link-analysis.png" alt="Link Analysis" width="100%" />
    </td>
  </tr>
</table>

<br/>

---

## `>_ Authentication Analysis`

MBOX Viewer interprets archived authentication fields:

```
Authentication-Results      →  PASS · FAIL · SOFTFAIL · NEUTRAL · UNKNOWN
ARC-Authentication-Results  →  Chain validation
Received-SPF                →  Sender Policy Framework result
DKIM-Signature              →  DomainKeys signature
ARC-Seal / ARC-Message-Sig  →  ARC chain integrity
```

> SPF PASS and DKIM PASS do not automatically imply DMARC PASS. The application evaluates each independently.

<br/>

<div align="center">
  <img src="public/screenshots/04-authentication.png" alt="Authentication and Delivery Path Analysis" width="100%" />
</div>

<br/>

---

## `>_ Privacy Architecture`

```
  ┌──────────────┐
  │  .MBOX FILE  │  ← stays on your device
  └──────┬───────┘
         │  Browser File API (no upload)
         ▼
  ┌──────────────┐
  │  Web Worker  │  ← isolated background thread
  └──────┬───────┘
         │
         ▼
  ┌──────────────┐
  │  MBOX Parser │
  └──────┬───────┘
         │
         ▼
  ┌──────────────┐
  │  MIME Parser │  (PostalMime)
  └──────┬───────┘
         │
         ▼
  ┌──────────────┐
  │   IndexedDB  │  ← local browser storage
  └──────┬───────┘
         │
    ┌────┴────────────────────────┐
    │                             │
    ▼                             ▼
Email Viewer               Analysis Engine
Search                     Digital Forensics
```

<br/>

---

## `>_ Security Model`

HTML email is **untrusted content**. MBOX Viewer enforces:

| Protection | Mechanism |
|---|---|
| Script blocking | Sandboxed `<iframe>` |
| HTML sanitization | Strip dangerous elements/attrs |
| Remote resource blocking | Off by default, opt-in |
| Tracking pixel mitigation | External resources blocked |
| Attachment isolation | Object URLs, no auto-execute |
| External navigation | Controlled link handling |

<br/>

---

## `>_ Technology Stack`

<br/>

<table>
<tr>
<th>Layer</th>
<th>Technologies</th>
</tr>
<tr>
<td><strong>Application</strong></td>
<td>

![Next.js](https://img.shields.io/badge/Next.js-000?logo=nextdotjs&logoColor=white&style=flat-square)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black&style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white&style=flat-square)

</td>
</tr>
<tr>
<td><strong>UI</strong></td>
<td>

![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square)
![shadcn/ui](https://img.shields.io/badge/shadcn/ui-000?style=flat-square)
![Lucide](https://img.shields.io/badge/Lucide_React-F56565?style=flat-square)

</td>
</tr>
<tr>
<td><strong>Email Processing</strong></td>
<td>PostalMime · Custom MBOX streaming · Web Workers · Browser File APIs</td>
</tr>
<tr>
<td><strong>Storage</strong></td>
<td>

![IndexedDB](https://img.shields.io/badge/IndexedDB-Local-00e5ff?style=flat-square)
![Dexie.js](https://img.shields.io/badge/Dexie.js-ORM-00e5ff?style=flat-square)

</td>
</tr>
<tr>
<td><strong>State & Data</strong></td>
<td>Zustand · Zod · Client-side search</td>
</tr>
<tr>
<td><strong>Visualization</strong></td>
<td>Recharts</td>
</tr>
<tr>
<td><strong>Cryptography</strong></td>
<td>Web Crypto API · SHA-256</td>
</tr>
<tr>
<td><strong>Deployment</strong></td>
<td>

![Vercel](https://img.shields.io/badge/Vercel-000?logo=vercel&logoColor=white&style=flat-square)

</td>
</tr>
</table>

<br/>

---

## `>_ Architecture`

```
                      MBOX VIEWER
                           │
           ┌───────────────┴───────────────┐
           │                               │
      Application UI               Processing Engine
           │                               │
      Next.js / React               Web Workers (×N)
      TypeScript                          │
           │                        MBOX Streaming Parser
           │                               │
           │                          PostalMime
           │                               │
           └───────────────┬───────────────┘
                           │
                        Dexie.js
                           │
                        IndexedDB
                           │
           ┌───────────────┼───────────────┐
           │               │               │
         Viewer          Search         Analysis
                                            │
                                    Digital Forensics
                                    Evidence Manifest
```

<br/>

---

## `>_ Getting Started`

### Prerequisites

```bash
node --version   # 20+
npm --version    # 9+
```

### Quick Start

```bash
# Clone
git clone https://github.com/RishvinReddy/mbox-viewer.git
cd mbox-viewer

# Install
npm install

# Develop
npm run dev
```

Open [`http://localhost:3000`](http://localhost:3000)

### Production

```bash
npm run build
npm start
```

<br/>

---

## `>_ How to Use`

```
1  →  Open MBOX Viewer in your browser
2  →  Click "Open MBOX File" or drag-and-drop an .mbox archive
3  →  Browser initializes local workspace (no upload)
4  →  Archive streams and parses progressively
5  →  Browse emails while parsing continues
6  →  Use Search to locate specific messages
7  →  Use Analysis workspace for forensic investigation
8  →  Tag evidence, log findings, export Evidence Manifest
```

Full walkthrough → **[HOW_TO_USE.md](HOW_TO_USE.md)**

<br/>

---

## `>_ Supported Sources`

| Source | Compatibility |
|---|---|
| Google Takeout (`.mbox`) | ✅ Primary target |
| Mozilla Thunderbird | ✅ Supported |
| Standard MBOX-compatible clients | ✅ Best effort |
| Custom / non-standard MBOX variants | ⚠️ Varies |

<br/>

---

## `>_ Roadmap`

| Feature | Status |
|---|---|
| Core email viewer | ✅ Shipped |
| MBOX streaming parser | ✅ Shipped |
| Analysis workspace (12 modules) | ✅ Shipped |
| Evidence Manifest export | ✅ Shipped |
| Authentication analysis (SPF/DKIM/DMARC) | ✅ Shipped |
| Timeline explorer | ✅ Shipped |
| Cross-Email Correlation Engine | ✅ Shipped |
| Interactive Relationship Graphs | ✅ Shipped |
| IOC Threat Intelligence Extraction | ✅ Shipped |
| Thread & Conversation Reconstruction | ✅ Shipped |
| Rule-Based Anomaly Detection | ✅ Shipped |
| Investigation Case Management | ✅ Shipped |
| Comprehensive PDF/Print Case Reports | ✅ Shipped |
| Advanced query language | 🔜 Planned |
| AI-assisted investigation | 🔜 Planned |
| Multi-mailbox workspaces | 🔜 Planned |
| PWA / offline mode | 🔜 Planned |

<br/>

---

## `>_ Forensic Notice`

> MBOX Viewer is an **analysis and research tool**. It is not a certified forensic acquisition system.

The application does **not** guarantee:

- ❌ Legal admissibility
- ❌ Court-approved chain of custody
- ❌ Complete malware detection
- ❌ Definitive phishing detection
- ❌ Authoritative sender attribution

Results should be independently validated using appropriate forensic procedures before use in high-stakes proceedings.

<br/>

---

## `>_ Security`

Security vulnerabilities must **not** be disclosed publicly.

Report privately via: **[SECURITY.md](SECURITY.md)**

<br/>

---

## `>_ Contributing`

Contributions, bug reports, documentation improvements, and feature proposals are welcome.

```
1  →  Review the project architecture
2  →  Read CODE_OF_CONDUCT.md
3  →  Check existing issues
4  →  Create a focused branch
5  →  Test your changes
6  →  Submit a pull request
```

<br/>

---

## `>_ License`

```
MIT License — Copyright (c) 2026 Rishvin Reddy
```

See **[LICENSE](LICENSE)** for full terms.

<br/>

---

<br/>

<div align="center">

```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│   >_ MBOX_VIEWER                                                    │
│      BY RISHVIN REDDY                                               │
│                                                                     │
│   Privacy-first email archive analysis and digital forensics.       │
│                                                                     │
│   ✦  Local processing    ✦  No upload    ✦  Open source            │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

<br/>

**Designed & Developed by [Rishvin Reddy](https://rishvinreddy.vercel.app)**

[![Portfolio](https://img.shields.io/badge/Portfolio-rishvinreddy.vercel.app-00e5ff?style=for-the-badge)](https://rishvinreddy.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-RishvinReddy-181717?style=for-the-badge&logo=github)](https://github.com/RishvinReddy)

<br/>

</div>
