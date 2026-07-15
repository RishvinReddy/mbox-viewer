# MBOX Viewer - Forensics Workstation

A browser-native, fully client-side application for parsing, visualizing, and extracting threat intelligence from `.mbox` email archives.

Built with performance, privacy, and deep intelligence extraction in mind. 

## 🚀 Features
- **100% Offline / Privacy-First**: All `.mbox` parsing and data extraction happens entirely in your browser using local JavaScript. Your evidence files never leave your machine.
- **Deep Intelligence Extraction**: Automatically scans email bodies and extracts defanged URLs (`hxxp[://]malicious[.]com`) to safely uncover phishing infrastructure.
- **Advanced Threat Graph**: An interactive, physics-based network graph (powered by Vis.js) that maps communications and automatically infers/highlights internal vs. external domains to detect lateral movement.
- **Authentication Health**: Parses raw MIME headers to evaluate SPF, DKIM, and DMARC status, visually flagging spoofing attempts.
- **Instant Search**: Millisecond-level filtering across thousands of records.
- **Raw MIME Inspection**: Direct access to raw message source and envelope headers.

## 🛠 Usage
This application is completely static. 
You can run it locally or host it via GitHub pages. No backend or build step is required!

### Local Usage
1. Clone the repository.
2. Run a local web server (e.g., `python3 -m http.server 8000`).
3. Open your browser and navigate to `http://localhost:8000`.

### GitHub Pages (Hosting)
1. Fork or push this repository to GitHub.
2. Go to **Settings > Pages**.
3. Set the source to your `main` branch.
4. Your application will be live at `https://<your-username>.github.io/<repo-name>/`.

## 👨‍💻 Author
Developed by [Rishvin Reddy](https://rishvinreddy.github.io).
