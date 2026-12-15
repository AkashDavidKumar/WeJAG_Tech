# WeJAG Technologies

Official company website and custom Visual CMS for **WeJAG Technologies** (`https://wejag.com`).

## Tech Stack
- **Frontend:** React, Vite, JavaScript, Tailwind CSS, React Router, Lucide React, Framer Motion, React Hook Form, Zod
- **Backend:** Firebase (Auth, Firestore, Storage, Cloud Functions, Cloud Messaging, App Check, Hosting)
- **Email:** Nodemailer (via Firebase Cloud Functions)
- **Tooling:** ESLint, Prettier, Vitest

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Firebase web configuration:
   ```bash
   cp .env.example .env.local
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```

4. **Run linting, tests, and production build:**
   ```bash
   npm run lint
   npm test
   npm run build
   ```

5. **Initial Owner Provisioning (one-time, after creating the first user in Firebase Auth):**
   ```bash
   set GOOGLE_APPLICATION_CREDENTIALS=C:\path\to\service-account.json
   node functions/src/bootstrapOwner.js owner@wejag.com "Owner Name"
   ```
   *(Never commit service-account JSON files or `.env.local` to Git.)*

6. **Configure SMTP Secrets & Deploy Functions (Firebase Blaze Plan required):**
   ```bash
   firebase functions:secrets:set SMTP_HOST
   firebase functions:secrets:set SMTP_PORT
   firebase functions:secrets:set SMTP_USER
   firebase functions:secrets:set SMTP_PASS
   firebase functions:secrets:set SMTP_FROM_EMAIL
   firebase functions:secrets:set SMTP_FROM_NAME
   firebase functions:secrets:set SMTP_REPLY_TO
   firebase deploy --only functions,firestore:rules,firestore:indexes
   ```

## Documentation
- [Project Plan](./PROJECT_PLAN.md)
- [System Architecture](./ARCHITECTURE.md)
- [Database Schema](./DATABASE_SCHEMA.md)
- [Security Architecture](./SECURITY.md)
- [Development Progress](./DEVELOPMENT_PROGRESS.md)
