# WeJAG Technologies — Security Architecture & Guidelines

## 1. Role-Based Access Control (RBAC)
All authorization is enforced server-side using Firebase Auth Custom Claims (`role`) and Firestore/Storage Security Rules. Client-side role checks are for UI presentation only.

| Role | Website Content (Pages, Services, Projects, Media) | Global Theme & SEO | Inquiries & CRM | Team & Roles | Security & Audit Logs |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Owner** | Full | Full | Full | Full | Full |
| **Admin** | Full | Full | Full | Editors & Sales only | Read Audit Logs |
| **Editor** | Create, Edit, Upload | Read | None | None | None |
| **Sales** | Read | None | Read, Update Status, Notes, Assign | None | None |
| **Viewer** | Read | Read | Read permitted reports | None | None |

---

## 2. Public vs. Private Access Rules
- **Unauthenticated Visitors:**
  - May ONLY read published `pages`, enabled `services`, published `projects`, published `testimonials`, `media`, and `siteSettings/global`.
  - CANNOT read `inquiries`, `inquiries/*/notes`, `teamMembers`, `notifications`, `auditLogs`, or `pageVersions`.
  - CANNOT write directly to `inquiries` from the client; inquiries must pass through the validated, rate-limited, App-Check-protected Cloud Function.

---

## 3. Input Validation & XSS Prevention
- **No Arbitrary HTML/JS:** The Visual Page Builder uses structured JSON blocks mapped to React components.
- **Rich Text Sanitization:** All rich-text fields are sanitized using `DOMPurify` before rendering.
- **Schema Validation:** Forms use `Zod` on the client and strict schema validation in Cloud Functions.

---

## 4. Secrets & Environment Protection
- `.env` and service-account JSON files are strictly excluded via `.gitignore`.
- `VITE_*` variables contain ONLY public Firebase web configuration (never SMTP passwords or Admin SDK keys).
- SMTP credentials and server secrets are stored exclusively in Firebase Functions Secrets (`defineSecret`).

---

## 5. Additional Protections
- **Firebase App Check:** Protects Cloud Functions, Firestore, and Storage from unauthorized clients.
- **File Upload Validation:** Enforces allowed MIME types (`image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`) and max file size (5 MB) in both client UI and `storage.rules`.
- **Audit Logging:** Privileged actions (publishing, role changes, deletions, settings updates) are logged in `auditLogs` via Cloud Functions.
- **Inquiry & Spam Protection:** Public inquiries submit exclusively through the `submitInquiry` Cloud Function (`inquiries` client `create` is `false`). Server-side checks enforce honeypot rejection, field validation, 5-minute duplicate-submission prevention, and 15-minute rate limits (`inquiryRateLimits` is locked to server-only access). CSV exports neutralize spreadsheet formula injection (`=`, `+`, `-`, `@`).
- **Initial Owner Setup:** No public registration route exists; the initial `owner` account is provisioned via `functions/src/bootstrapOwner.js` using a local `GOOGLE_APPLICATION_CREDENTIALS` service-account key (never committed to Git).
- **Team & Role Changes:** `teamMembers` writes are locked (`allow write: if false`) in `firestore.rules`. All team invitations, role updates, and account suspensions execute exclusively through trusted Cloud Functions (`inviteTeamMember`, `updateTeamMemberRole`, `setTeamMemberStatus`), which verify Firebase Custom Claims server-side and record `auditLogs`.
