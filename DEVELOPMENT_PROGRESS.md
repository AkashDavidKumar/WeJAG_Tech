# WeJAG Technologies — Development Progress

## Current Phase: Phase 6 — Email Automation & Notifications (Completed)
**Next Phase:** Phase 7 — Security Hardening (Awaiting Approval)

| Phase | Description | Status | Notes |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Project Foundation | Completed | Commit `9342b9c` |
| **Phase 2** | Public Website | Completed | Commit `baf71e5` |
| **Phase 3** | Authentication & Admin Dashboard | Completed | Commit `61ec848` |
| **Phase 4** | CMS & Visual Page Builder | Completed | Commit `41e02b8` |
| **Phase 5** | Inquiry Management & CRM | Completed | Commit `d3a531e` |
| **Phase 6** | Email Automation & Notifications | Completed | Nodemailer SMTP service with Firebase Functions Secrets, 5 HTML-escaped + plain-text email templates, idempotent `emailLogs` outbox with retry limits, FCM service worker & opt-in device token registration (`fcmTokens`), `/admin/notifications` Notification Center & `notificationPreferences`, hardened `firestore.rules` & `firestore.indexes.json`, Vitest email & notification tests |
| **Phase 7** | Security Hardening | Pending | — |
| **Phase 8** | Testing & Production Deployment | Pending | — |

---

## Phase 6 Checklist
- [x] Push Phase 5 (`d3a531e`) to `origin/main` and verify remote
- [x] Implement HTML-escaped email templates (`functions/src/emailTemplates.js`)
- [x] Implement Nodemailer SMTP service & idempotent outbox (`functions/src/emailService.js`)
- [x] Wire Firebase Functions Secrets, inquiry emails, assignment emails, team invite emails, and FCM multicast push (`functions/src/index.js`)
- [x] Implement FCM service worker (`public/firebase-messaging-sw.js`) and client service (`src/services/firebase/notificationService.js`)
- [x] Build `/admin/notifications` Notification Center & Preferences UI (`NotificationsPage.jsx`)
- [x] Harden `firestore.rules` & `firestore.indexes.json` for `emailLogs`, `notificationPreferences`, `fcmTokens`, `notifications`
- [x] Add Vitest tests (`tests/emailService.test.js`, `tests/NotificationsCenter.test.jsx`) and run `lint`, `test`, `build`
