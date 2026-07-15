# Contributing to MBOX Viewer

Hi! I'm Rishvin Reddy, the creator of MBOX Viewer. First off, thank you for checking out my project and considering contributing! I built this tool to help others process and analyze forensics data securely, and it's awesome to have people like you wanting to help make it even better.

Whether you're fixing a bug, suggesting a new feature, or just cleaning up some code, your help is incredibly appreciated.

## How You Can Help

### 1. Reporting Bugs
If you find a bug in the source code or a mistake in the documentation, please let me know! You can help by submitting an issue to the GitHub Repository. 

**Before submitting an issue, please take a quick look to see if someone else has already reported it.**

When reporting a bug, it helps me out a lot if you include:
- A clear and descriptive title.
- Exact steps to reproduce the issue.
- The environment you are using (Browser version, OS).
- Any relevant console errors (press F12 to open the developer tools).

### 2. Suggesting Enhancements
I am always looking for ways to improve this tool! If you have a great idea for a new feature, please create an issue and provide:
- A clear and descriptive title.
- A detailed description of how the feature would work.
- Why you think this feature would be useful for others.

### 3. Submitting Pull Requests
If you want to write code and fix an issue yourself, that's amazing! Here is my workflow:
1. Fork the repo and create your branch from `main`.
2. Make your changes (keep them focused on a single issue if possible).
3. If you've changed how things work, please update the README or documentation.
4. Issue that pull request! I will review it as soon as I can.

## My Code Style & Philosophy
- **Zero Backend:** This is the most important rule. This tool is designed to be 100% client-side for absolute privacy. Please do not submit PRs that require a backend server, database, or API.
- **Vanilla Tech Stack:** I intentionally built this without React, Vue, or heavy build tools so it remains easy to run offline. Please stick to vanilla HTML, CSS, and JS.
- **Indentation:** I use 4 spaces for indentation.

## Development Setup
Because I designed this without build tools, getting it running locally is super easy:
1. Clone the repository to your machine.
2. Run a local web server in the project folder (e.g., `python3 -m http.server`).
3. Navigate to `http://localhost:8000` in your browser.

That's it! Thank you again for helping me make this project great for everyone.
