# How to Use MBOX Viewer

MBOX Viewer is a privacy-first application for opening, exploring, searching, and analyzing MBOX email archives directly in your browser.

**Developed by [Rishvin Reddy](https://rishvinreddy.vercel.app)**

---

## 1. Open the Application

Launch MBOX Viewer in a supported modern browser. The landing page explains the application's privacy model, features, and analysis capabilities.

---

## 2. Open an MBOX Archive

Click **Open MBOX File** or drag and drop an `.mbox` file into the file drop area.

Example:
```text
Takeout.mbox
```

The application validates the selected archive before beginning processing.

---

## 3. Local Processing

The mailbox is designed to be processed locally in your browser. The processing pipeline is approximately:

```
MBOX
 ↓
Browser File API
 ↓
Web Worker
 ↓
MBOX Parser
 ↓
MIME Parser
 ↓
IndexedDB
 ↓
Viewer
```

The application does not require the complete mailbox to be uploaded to an application server for normal local analysis.

---

## 4. Processing Progress

After opening an archive, you may see information such as:

```
Processing
Emails discovered: 9,483
Attachments: 2,041
Progress: 18%
```

Emails may become available progressively while parsing continues.

---

## 5. Browse Emails

Use the email list to navigate through discovered messages. Each record can display information such as:

- Sender
- Subject
- Date
- Attachment status
- Evidence status

Select an email to open it.

---

## 6. Message View

The **MESSAGE** tab reconstructs the email into a readable email-client-style interface. Depending on the message, it may contain:

- Sender
- Recipient
- Subject
- Date
- HTML content
- Plain-text content
- Inline content
- Attachments

---

## 7. HTML and Plain Text

Where both formats are available, switch between **HTML** and **Plain Text**.

Remote content may be blocked by default for privacy and security.

---

## 8. Remote Images

Some HTML emails reference images hosted on external servers. MBOX Viewer may block these resources by default.

If you choose to load remote resources, your browser may connect to third-party servers. Only enable remote content when you understand and accept the privacy implications.

---

## 9. Details

Open the **DETAILS** tab to inspect structured metadata. This may include:

- From
- To
- CC
- Reply-To
- Date
- Message-ID
- Authentication information
- Delivery path
- Gmail metadata
- MBOX envelope information

---

## 10. Headers

Open **HEADERS** to inspect email headers in structured categories.

**General** — From · To · Subject · Date · Message-ID

**Delivery** — Delivered-To · Return-Path · Received

**Authentication** — Authentication-Results · Received-SPF · DKIM-Signature · ARC-Seal · ARC-Message-Signature

**MIME** — MIME-Version · Content-Type · Content-Disposition · Content-Transfer-Encoding

**Gmail** — X-GM-THRID · X-Gmail-Labels

**Other** — Any remaining headers are preserved for inspection where available.

---

## 11. Source

The **SOURCE** tab provides access to the underlying message representation.

**Raw MBOX** — Includes the MBOX envelope separator.

**RFC822** — Displays the extracted RFC-style email message.

The source view is useful for technical and forensic investigation.

---

## 12. Search

Use the search interface to locate messages. Search may include:

- Sender
- Recipient
- Subject
- Body
- Domain
- Attachment
- Date

Advanced operators may include:

```text
from:user@example.com
to:user@example.com
subject:invoice
has:attachment
after:2026-01-01
before:2026-07-01
domain:example.com
```

---

## 13. Attachments

Open the **Attachments** workspace to inspect files extracted from emails. Information may include:

- Filename
- MIME type
- Size
- Sender
- Source email
- SHA-256

> Never execute an attachment simply because it was extracted successfully. Treat unknown attachments as untrusted.

---

## 14. Analysis

The **Analysis** workspace can provide:

- Communication analysis
- Timeline analysis
- Domain analysis
- Attachment analysis
- Authentication analysis
- Anomaly analysis
- IOC extraction
- Thread analysis
- Link analysis
- Relationship analysis

Analysis results should be treated as investigative observations rather than definitive conclusions.

---

## 15. Authentication

MBOX Viewer may interpret archived authentication information for SPF, DKIM, DMARC, and ARC.

Possible states include: `PASS` · `FAIL` · `SOFTFAIL` · `NEUTRAL` · `UNKNOWN`

These values are generally derived from evidence contained in the archived message headers.

---

## 16. Tag Evidence

Important emails can be tagged for investigation. Use **Tag Evidence** to mark a relevant record.

---

## 17. Add Findings

When an email requires further investigation, create a finding. A finding may include:

- Title
- Severity
- Related email
- Indicators
- Investigator notes

---

## 18. Find Related

Use **Find Related** to correlate an email with other records. Possible relationships include:

- Same sender
- Same domain
- Same IP
- Same URL
- Same attachment hash
- Same subject
- Same thread

---

## 19. Privacy

MBOX Viewer is designed around local processing. However, users should understand that optional actions such as loading remote email resources or using future external integrations may generate network requests.

Review the Privacy section of the application before enabling such functionality.

---

## 20. Clear Local Data

When finished, use the application's storage/privacy controls to remove locally stored mailbox data if required.

This may remove:

- Parsed emails
- Attachments
- Analysis results
- Search data
- Findings
- Notes

Ensure anything you need has been exported before deleting local data.

---

## Troubleshooting

**Emails show "Unknown Sender"**
The message may genuinely lack a usable sender header, or parsing may have partially failed. Inspect `DETAILS → Parser Diagnostics` and `SOURCE`.

**Email shows "(No Subject)"**
The original message may not contain a Subject header. Check `HEADERS → General → Subject`.

**HTML Email Does Not Display Correctly**
Try switching to Plain Text. Some email HTML relies on remote resources or unsupported markup.

**Images Are Missing**
Remote images may have been blocked intentionally. Use **Load Remote Images** only if you accept the privacy implications.

**Parsing Fails**
Possible causes include: corrupted MBOX data, unsupported MBOX variation, browser storage limitations, extremely large individual messages, or malformed MIME structures. Review parser diagnostics for additional information.

---

**Project author:** [Rishvin Reddy](https://rishvinreddy.vercel.app)
