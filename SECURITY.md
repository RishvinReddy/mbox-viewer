# Security Policy

Security is an important part of MBOX Viewer because the application processes potentially untrusted email archives, HTML content, headers, links, and attachments.

**Project Maintainer: [Rishvin Reddy](https://rishvinreddy.vercel.app)**

---

## Supported Versions

Security fixes are generally applied to the latest actively maintained version of MBOX Viewer.

| Version | Supported |
|---|---|
| Latest release | ✅ Yes |
| Development branch | ⚠️ Best effort |
| Older releases | ❌ No guarantee |

Users are encouraged to use the latest available version.

---

## Reporting a Vulnerability

Please do **not** publicly disclose security vulnerabilities through:

- Public GitHub issues
- Public discussions
- Social media
- Pull request comments

Public disclosure before a fix is available may put users at risk.

Instead, contact the project maintainer privately through an appropriate private contact method listed on:

**[https://rishvinreddy.vercel.app](https://rishvinreddy.vercel.app)**

Include as much information as reasonably possible.

---

## What to Include

A useful vulnerability report should contain:

1. Vulnerability description
2. Affected component
3. Steps to reproduce
4. Expected behavior
5. Actual behavior
6. Potential impact
7. Browser and operating system
8. Application version or commit
9. Proof of concept, if safe to provide
10. Suggested remediation, if known

Please avoid including unnecessary sensitive personal information or real private mailbox data.

---

## Security Scope

Security-sensitive components include:

### MBOX Processing
- MBOX boundary detection
- MIME parsing
- Character decoding
- Large-file processing
- Parser memory handling

### HTML Email Rendering
- HTML sanitization
- Sandboxed iframe behavior
- Script blocking
- External resource handling
- Dangerous URL handling
- CSS-based external requests

### Attachments
- Attachment extraction
- Filename sanitization
- MIME handling
- Object URLs
- Attachment downloads
- Hash calculation

### Browser Storage
- IndexedDB
- Local analysis state
- Investigation notes
- Findings
- Cached mailbox information

### Application Security
- Cross-site scripting
- Content Security Policy bypasses
- Unsafe HTML injection
- Prototype pollution
- Dependency vulnerabilities
- Unauthorized network requests

---

## Email Content Is Untrusted

All imported mailbox content must be considered untrusted. An email may contain:

- Malicious HTML
- Script payloads
- Tracking pixels
- External resources
- Dangerous links
- Malformed MIME
- Extremely large payloads
- Malicious attachments
- Unexpected character encodings

The application should never assume that an email is safe merely because it exists inside an MBOX archive.

---

## HTML Rendering Security

HTML email should be:

- Sanitized
- Rendered in an isolated/sandboxed environment
- Prevented from executing scripts
- Prevented from automatically submitting forms
- Prevented from navigating the parent application
- Prevented from automatically opening popups
- Prevented from automatically loading remote resources by default

Remote resources should require explicit user action where applicable.

---

## Remote Content

Remote email content can have privacy implications. Loading a remote image or other resource may expose information such as:

- IP address
- Approximate network location
- Browser/network metadata
- Time the message was viewed

For this reason, remote content should remain blocked by default.

---

## Attachments

MBOX Viewer does not guarantee that extracted attachments are safe. Users should treat attachments as potentially malicious. The application should never automatically execute an attachment.

File hashes are integrity identifiers and do not prove that a file is safe.

---

## Local-First Security Model

MBOX Viewer is designed so that normal mailbox parsing occurs locally in the browser. Future features that communicate with external services must clearly disclose this behavior before transmitting mailbox-derived information.

---

## Dependency Security

Project dependencies should be kept current. Recommended maintenance includes:

```bash
npm audit
```

And reviewing automated dependency security alerts where configured. Security updates should be tested before deployment.

---

## Forensic Limitations

MBOX Viewer is not represented as a certified digital-forensics acquisition platform. Security and forensic results should not automatically be interpreted as proof of:

- Malware
- Phishing
- Sender identity
- Message authenticity
- Criminal activity
- Evidence tampering

Results should be independently validated when used in high-stakes investigations.

---

## Responsible Disclosure

Researchers are encouraged to:

- Report vulnerabilities privately
- Avoid accessing data belonging to others
- Avoid destructive testing against production systems
- Minimize collection of sensitive data
- Allow reasonable time for remediation before public disclosure

---

## Maintainer

**Rishvin Reddy**

Portfolio: [https://rishvinreddy.vercel.app](https://rishvinreddy.vercel.app)

Thank you for helping improve the security of MBOX Viewer.
