<div align="center">
  <img src="./icon.png" alt="MBOX Viewer Logo" width="250" height="250" style="border-radius: 20%; box-shadow: 0 4px 30px rgba(0, 240, 255, 0.4);" />
  
  # MBOX Viewer & Forensics Workstation
  
  **A browser-native, fully client-side application for parsing, visualizing, and extracting threat intelligence from `.mbox` email archives.**

  [![License: MIT](https://img.shields.io/badge/License-MIT-cyan.svg)](https://opensource.org/licenses/MIT)
  [![Platform: Web](https://img.shields.io/badge/Platform-Web-blue.svg)](#)
  [![Security: Zero Backend](https://img.shields.io/badge/Security-Zero_Backend-success.svg)](#)
  [![Made by: Rishvin Reddy](https://img.shields.io/badge/Made_by-Rishvin_Reddy-blueviolet.svg)](https://rishvinreddy.github.io)

</div>

<br>

MBOX Viewer is designed for cybersecurity professionals, digital forensics investigators, and power users who need to analyze large email dumps quickly and securely. 

Built with an ultra-premium, dark-mode cyber aesthetic, it processes everything **entirely in your local browser** to guarantee absolute data privacy.

## 🚀 Key Features

* **100% Offline & Privacy-First:** Parse gigabytes of evidence files without ever uploading your data to a remote server.
* **Deep Intelligence Extraction:** Automatically extracts and defangs URLs (e.g., `hxxp[://]malicious[.]com`) to safely expose phishing infrastructure.
* **Interactive Threat Graphing:** Maps communications using a physics-based network graph to detect lateral movement and internal vs. external domain interaction.
* **Authentication Health Checks:** Parses raw MIME headers to evaluate SPF, DKIM, and DMARC status, instantly flagging spoofing attempts.
* **Lightning Fast Search:** Filter thousands of email records in milliseconds.

---

## 🏗 System Architecture

The core philosophy of this tool is **Zero Backend Dependency**. It leverages modern HTML5 web APIs to process massive files locally.

```mermaid
flowchart LR
    subgraph Browser["Client Browser (100% Offline)"]
        UI["Sleek UI (CSS/HTML)"]
        Parser["MBOX Parser Engine"]
        Sanitizer["DOMPurify Sandbox"]
        Graph["Vis.js Threat Graph"]
    end

    UI <--> Parser
    Parser --> Sanitizer
    Parser --> Graph

    classDef default fill:#0a0a0a,stroke:#00f0ff,stroke-width:2px,color:#fff;
    style Browser fill:transparent,stroke:#00f0ff,stroke-dasharray: 5 5,color:#fff;
```

## 🔄 Data Processing Flow

Here is exactly how your `.mbox` file is processed without ever leaving your machine:

```mermaid
flowchart TD
    A([User Drops .mbox File]) --> B{Browser File API}
    B -->|Read in Chunks| C[Regex MIME Stream Splitter]
    C --> D[Header Extraction]
    C --> E[Body Decoding]
    D --> F{Authentication Engine}
    F -->|Check SPF/DKIM| G[Identify Spoofing]
    E --> H[URL Extraction & Defanging]
    E --> I[DOMPurify HTML Sanitization]
    
    G --> J[(Local Indexed Memory)]
    H --> J
    I --> J
    J --> K([Render to Sleek Cyber UI])

    classDef default fill:#0a0a0a,stroke:#00f0ff,stroke-width:2px,color:#fff;
    classDef highlight fill:#141414,stroke:#00f0ff,stroke-width:2px,color:#00f0ff;
    class K highlight;
```

---

## 🛠 Usage & Installation

Because MBOX Viewer is completely static, **no backend or build tools are required!**

### Option 1: Live Demo (GitHub Pages)
You don't even need to download it. Simply visit the live version hosted directly on GitHub Pages.
> **[Open Live Tool Here](#)** *(Replace with your GitHub pages URL)*

### Option 2: Local Execution
If you prefer an air-gapped environment for high-security forensics:
1. Clone the repository to your local machine:
   ```bash
   git clone https://github.com/RishvinReddy/mbox-viewer.git
   ```
2. Start a basic local web server:
   ```bash
   cd mbox-viewer
   python3 -m http.server 8000
   ```
3. Open your browser and navigate to `http://localhost:8000`.

---

## 🤝 Contributing & Security

This project was built to help the community. If you have feature ideas, bug fixes, or design improvements, please feel free to contribute!

* **[Contributing Guidelines](./CONTRIBUTING.md)**: How to submit pull requests and issues.
* **[Code of Conduct](./CODE_OF_CONDUCT.md)**: Let's keep the community safe and welcoming.
* **[Security Policy](./SECURITY.md)**: How to safely report vulnerabilities.

---

## 👨‍💻 Author

**Developed by [Rishvin Reddy](https://rishvinreddy.github.io)**. 

Feel free to reach out, fork the project, or use it to bolster your digital investigations. If this tool helps you catch a bad guy, I'd love to hear about it!
