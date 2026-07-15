# Security Policy

Security is a top priority for me, especially since MBOX Viewer is designed to handle potentially sensitive digital forensics data and emails. I built this tool to help others, and ensuring their data remains secure is paramount.

## Supported Versions

Currently, I only actively support and provide security updates for the latest code on the `main` branch. 

| Version | Supported          |
| ------- | ------------------ |
| main    | :white_check_mark: |
| older   | :x:                |

## Reporting a Vulnerability

If you discover a security vulnerability within MBOX Viewer, I ask that you **DO NOT open a public issue**. Since this tool is meant to help people, I want to ensure vulnerabilities are handled responsibly before they are made public.

Instead, please report it to me privately. You can reach out to me (Rishvin Reddy) directly via email or through private messaging on GitHub. 

When you report a vulnerability, please include:
- A detailed description of the issue.
- Step-by-step instructions on how I can reproduce it.
- Any potential impact you foresee.

I will acknowledge receipt of your vulnerability report as soon as I see it. If a fix is required, I will prioritize it and push a patch to the repository as quickly as possible.

## My Client-Side Security Guarantee
I specifically architected MBOX Viewer to be a **100% client-side application**. 
- There is NO backend server, NO database, and NO telemetry.
- Your `.mbox` files are parsed entirely locally inside your browser using the File API.
- Your data NEVER leaves your local machine.

To protect against Cross-Site Scripting (XSS) when rendering raw HTML emails, I utilize DOMPurify to aggressively sanitize all email content before it touches the DOM. If you find a bypass for this, please let me know immediately!
