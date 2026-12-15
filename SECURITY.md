# WeJAG Technologies — Security Architecture & Audit Report

## 1. Role-Based Access Control (RBAC)
All authorization is enforced server-side using Firebase Auth Custom Claims (`role`) and Firestore/Storage Security Rules. Client-side role checks are for UI presentation only.

| Role | Website Content (Pages, Services, Projects, Media) | Global Theme & SEO | Inquiries & CRM | Team & Roles | Security & Audit Logs |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Owner** | Full | Full | Full | Full | Full |
| **Admin** | Full | Full | Full | Editors & Sales only | Read Audit Logs |
| **Editor** | Create, Edit Drafts, Upload Raster | Read | None | None | None |
| **Sales** | Read | None | Read, Update Status, Notes, Assign | None | None |
| **Viewer** | Read | Read | Read permitted reports | None | None |

---

## 2. Public vs. Private Access Rules
- **Unauthenticated Visitors:**
  - May ONLY read published `pages`, enabled `services`, published `projects`, published `testimonials`, `media`, and `siteSettings/global`.
  - CANNOT read `inquiries`, `inquiries/*/notes`, `inquiries/*/activity`, `teamMembers`, `notifications`, `emailLogs`, `auditLogs`, `inquiryRateLimits`, or `pageVersions`.
  - CANNOT write directly to `inquiries`; inquiries must pass through the validated, rate-limited `submitInquiry` Cloud Function.

---

## 3. Input Validation, XSS, & Transport Security
- **No Arbitrary HTML/JS:** The Visual Page Builder uses structured JSON blocks mapped to React components.
- **Rich Text Sanitization:** All `rich_text` fields are sanitized using `DOMPurify` (`sanitizeHtml`).
- **Hosting Security Headers (`firebase.json`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security`.
- **Firebase App Check:** Initialized via `ReCaptchaV3Provider` when `VITE_FIREBASE_APP_CHECK_SITE_KEY` is configured.
- **Storage Rules (`storage.rules`):** Raster images (`jpeg`, `png`, `webp`, ≤5 MB) for `editor`+; `image/svg+xml` (≤1 MB) and deletes restricted to `admin`/`owner` to prevent SVG-based XSS.

---

## 4. Phase 7 Security Audit Findings

| Severity | Component | Finding | Fix Applied | Remaining Risk | Verification |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Medium** | `storage.rules` | `editor` could upload `image/svg+xml` and delete any `/media` file | Restricted SVG uploads (≤1 MB) and deletes to `admin`/`owner` | SVG files uploaded by Admin/Owner should still be trusted | Inspected & tested in `tests/securityHardening.test.jsx` |
| **Medium** | `firebase.json` | Missing HTTP security headers on Firebase Hosting | Added `X-Frame-Options`, `X-Content-Type-Options`, `HSTS`, `Referrer-Policy`, `Permissions-Policy` | CSP header not added yet to avoid blocking dynamic Firebase/font origins prior to Phase 8 verification | Inspected & tested in `tests/securityHardening.test.jsx` |
| **Low** | `src/services/firebase/config.js` | App Check was not initialized even when `VITE_FIREBASE_APP_CHECK_SITE_KEY` was set | Added `initializeAppCheck` with `ReCaptchaV3Provider` | Requires reCAPTCHA v3 site key in `.env.local` & Firebase Console enforcement | Code review & production build |
| **Low** | `functions/src/index.js` | `notifyInquiryAssigned` did not record an `auditLogs` entry | Added `writeAuditLog('inquiry.assign', ...)` | Live execution requires Blaze deployment | Code review |
| **High (Transitive)** | `npm audit --omit=dev` | `@grpc/grpc-js <=1.13.5` (via `firebase@11.x`) and `zod <4.6.6` require major-version bumps (`firebase@13.5.1`, `zod@4.6.7`) | Kept pinned versions per non-breaking policy; mitigated Zod memory exhaustion via strict `.max()` string bounds | Schedule major dependency upgrade window after Phase 8 | `npm audit --omit=dev` |
