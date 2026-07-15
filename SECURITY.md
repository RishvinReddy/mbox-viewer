# Security Policy

## Supported Versions

Currently, only the latest `main` branch of MBOX Viewer receives security updates.

| Version | Supported          |
| ------- | ------------------ |
| main    | :white_check_mark: |
| older   | :x:                |

## Reporting a Vulnerability

Security is a top priority for MBOX Viewer, especially since it deals with potentially sensitive forensics data.

If you discover a security vulnerability within MBOX Viewer, please DO NOT open a public issue. Instead, please report it privately to the maintainers.

Please send an email to Rishvin Reddy or contact the maintainer directly via GitHub. 
Provide a detailed description of the vulnerability and, if possible, steps to reproduce it.

We will acknowledge receipt of your vulnerability report and strive to send you regular updates about our progress. If a fix is required, we will prioritize it and push a patch as soon as possible.

## Client-Side Architecture Security
MBOX Viewer is designed as a **100% client-side application** with no backend. 
- MBOX files are parsed locally via the browser's File API.
- Files and data NEVER leave the user's local machine.
- DOMPurify is heavily utilized to sanitize raw HTML emails before rendering to prevent Cross-Site Scripting (XSS).
