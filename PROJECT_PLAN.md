# WeJAG Technologies — Project Plan

## 1. Overview
**Company:** WeJAG Technologies (`https://wejag.com`)
**Goal:** Build a production-ready, futuristic dark-themed company website paired with a powerful custom Visual CMS, CRM, email automation, push notifications, and strict role-based security.

### Business Areas
1. **Web Development** (Enabled at launch)
2. **Mobile Application Development** (Enabled at launch)
3. **Network Services** (CMS-managed, disabled until launch)
4. **Teaching and Technical Training** (CMS-managed, disabled until launch)

---

## 2. Development Phases

### Phase 1: Project Foundation
- Environment inspection and documentation (`PROJECT_PLAN.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `SECURITY.md`, `DEVELOPMENT_PROGRESS.md`, `README.md`).
- Initialize Git repository (`main` branch).
- Initialize React + Vite (JavaScript) project.
- Configure Tailwind CSS, ESLint, Prettier, and Vitest.
- Create modular directory structure (`src/components`, `src/pages`, `src/features`, `src/services`, `src/hooks`, `src/context`, `src/config`, `src/utils`, `src/styles`, `functions/`, `tests/`).
- Create `.env.example`, `.gitignore`, `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `storage.rules` (baseline placeholders).
- Create base App shell, routing skeleton, and smoke test.
- Verify `npm run lint`, `npm test`, and `npm run build`.

### Phase 2: Public Website
- Implement dynamic theme provider driven by CSS variables and Firestore `siteSettings`.
- Build public layout (Navbar, Footer, responsive mobile menu).
- Implement public routes: `/`, `/about`, `/services`, `/services/:slug`, `/portfolio`, `/portfolio/:slug`, `/contact`, `/privacy-policy`, `/terms-and-conditions`.
- Build all 12 configurable homepage sections with clearly marked editable placeholders (no invented biographies, client names, or stats).
- Implement dynamic SEO meta tags and Open Graph handling.

### Phase 3: Authentication & Admin Dashboard
- Implement Firebase Authentication (invite-only flow, password reset, email verification, session persistence).
- Implement server-verified RBAC (`owner`, `admin`, `editor`, `sales`, `viewer`) via custom claims.
- Build `/admin/login` and `/admin` SaaS layout (collapsible sidebar, topbar, breadcrumbs, toast notifications, loading/empty/error states).
- Build `/admin/dashboard` with real Firestore metrics (inquiries by status, published pages/projects, active services, recent activity).
- Build `/admin/team` for invitations, role management, suspension, and removal.

### Phase 4: CMS & Visual Page Builder
- Build Page Manager (`/admin/pages`, `/admin/pages/:id/edit`) with draft/publish/duplicate/delete/preview and version history (`pageVersions`).
- Build Visual Drag-and-Drop Page Builder (`/admin/page-builder`) with 3-panel layout (Component Palette, Live Responsive Canvas [Desktop/Tablet/Mobile], Property Inspector), 14 structured block types, and sanitized rich-text rendering.
- Build Global Theme Editor (`/admin/theme-editor`) with presets, colors, typography, spacing, and dark/light mode support.
- Build Navigation Manager (`/admin/navigation`), Services Manager (`/admin/services`), Portfolio Manager (`/admin/projects`), Testimonials Manager (`/admin/testimonials`), Media Manager (`/admin/media` with Firebase Storage + MIME/size validation), and SEO Manager (`/admin/seo`).

### Phase 5: Inquiry Management & CRM
- Build public Contact Form with React Hook Form + Zod validation, spam protection (honeypot/App Check/rate limit), and backend submission endpoint.
- Build Admin Inquiry CRM (`/admin/inquiries`) with real-time Firestore listeners, search, filters (date, service, status), priority, assignment, internal notes (private), status workflow, and CSV export.

### Phase 6: Email Automation & Notifications
- Implement Firebase Cloud Functions with Nodemailer (free-tier SMTP initially, credentials in Firebase Functions secrets).
- Implement idempotent HTML + plain-text email templates (company notification, customer acknowledgement, optional status updates) and delivery logs.
- Implement Firebase Cloud Messaging (`public/firebase-messaging-sw.js`), multi-device token registration, invalid token cleanup, notification preferences, and in-app Notification Center (`/admin/notifications`).

### Phase 7: Security Hardening
- Finalize and test Firestore Security Rules & Storage Security Rules across all 5 roles and unauthenticated visitors.
- Enable and verify Firebase App Check.
- Implement Cloud Function rate limiting, duplicate-submission prevention, input validation, and DOMPurify/XSS sanitization.
- Implement Audit Logs (`/admin/audit-logs`) and Security Test Suite.

### Phase 8: Testing & Production Deployment
- End-to-end verification (Vitest + Playwright responsive/functional tests).
- Configure `wejag-development` and `wejag-production` Firebase projects.
- Deploy to Firebase Hosting, configure `wejag.com` and `www.wejag.com` DNS with Hostinger, verify SSL/HTTPS and canonical redirects.
