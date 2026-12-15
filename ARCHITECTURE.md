# WeJAG Technologies — System Architecture

## 1. High-Level Architecture
WeJAG Technologies uses a **decoupled JAMstack + Serverless Firebase** architecture:

- **Frontend (SPA):** React 19 / Vite (JavaScript), Tailwind CSS, React Router, Framer Motion, React Hook Form + Zod, Lucide React.
- **State & Styling:** CSS Custom Properties (`--color-primary`, etc.) synchronized with Firestore `siteSettings/global` theme configuration.
- **Backend & Auth:** Firebase Authentication (custom claims for RBAC), Cloud Firestore, Firebase Storage, Firebase Cloud Functions (Node.js), Firebase Cloud Messaging (FCM), Firebase App Check.
- **Email:** Nodemailer inside Firebase Cloud Functions using server-side Secrets.
- **Hosting:** Firebase Hosting with CDN, SSL, and custom domain (`https://wejag.com`).

---

## 2. Directory Structure

```text
d:\weJAG_site\
├── public/
│   ├── logo.svg
│   ├── favicon.ico
│   └── firebase-messaging-sw.js
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/          # Reusable UI primitives (Button, Modal, Toast, Skeleton)
│   │   ├── layout/          # Public & Admin layout shells
│   │   ├── website/         # Public section renderers
│   │   └── cms/             # CMS shared editors & controls
│   ├── pages/
│   │   ├── public/          # Public route pages
│   │   └── admin/           # Admin route pages
│   ├── features/
│   │   ├── authentication/  # Login, session, RBAC guards
│   │   ├── dashboard/       # Admin overview metrics
│   │   ├── cms/             # Pages, SEO, Navigation, Settings
│   │   ├── page-builder/    # 3-panel drag-and-drop builder & block schemas
│   │   ├── theme/           # Global Theme Editor & CSS variable injector
│   │   ├── services/        # Services CRUD & ordering
│   │   ├── portfolio/       # Projects CRUD & gallery
│   │   ├── inquiries/       # Contact form & CRM
│   │   ├── notifications/   # FCM & in-app notification center
│   │   ├── team/            # Invitations & role management
│   │   └── media/           # Storage uploader & asset library
│   ├── hooks/
│   ├── context/
│   ├── services/
│   │   ├── firebase/        # Firebase app, auth, db, storage, functions, messaging
│   │   ├── email/           # Client triggers to email cloud functions
│   │   └── storage/         # Storage upload/delete helpers
│   ├── config/              # Constants, routes, role permissions, default theme
│   ├── utils/               # Sanitization, formatting, validation helpers
│   ├── styles/              # Tailwind entry & CSS variable definitions
│   ├── App.jsx
│   └── main.jsx
├── functions/
│   └── src/                 # Cloud Functions (inquiries, email, RBAC, FCM)
├── tests/                   # Unit, integration, and security rules tests
├── firestore.rules
├── firestore.indexes.json
├── storage.rules
├── firebase.json
├── .env.example
└── package.json
```

---

## 3. Core Architectural Decisions

### 3.1 Structured Block-Based Page Builder (No Arbitrary HTML/JS)
- Pages store an ordered array of validated block objects (`id`, `type`, `order`, `visible`, `content`, `styles`, `responsive`) defined in `src/features/page-builder/blockRegistry.js` (14 supported block types).
- `BlockRenderer.jsx` maps each `type` to a predefined React component and rejects unknown types.
- Any `rich_text` field is sanitized using `DOMPurify` (`sanitizeHtml`) before rendering to prevent XSS.
- Publishing creates an immutable snapshot in `pageVersions` and updates `pages` atomically via Firestore batched writes.

### 3.2 Centralized Theme Engine
- `siteSettings/global` stores theme tokens (colors, typography, radii, shadows, spacing).
- `ThemeContext` loads the active theme on startup (falling back to the default dark theme) and applies CSS variables to `:root`.
- Both the public website and the Visual Page Builder live preview consume the same CSS variables.

### 3.3 Server-Verified Authorization
- Client UI hides/disables controls based on role, **and** Firestore Security Rules + Cloud Functions enforce permissions via Firebase Auth Custom Claims (`role: 'owner' | 'admin' | 'editor' | 'sales' | 'viewer'`).
- Privileged mutations (inviting users, assigning roles, submitting inquiries with rate-limiting/email, sending FCM notifications) execute through Cloud Functions.
