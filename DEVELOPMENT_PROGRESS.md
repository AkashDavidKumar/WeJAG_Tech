# WeJAG Technologies — Development Progress

## Current Phase: Phase 5 — Inquiry Management & CRM (Completed)
**Next Phase:** Phase 6 — Email Automation & Notifications (Awaiting Approval)

| Phase | Description | Status | Notes |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Project Foundation | Completed | Commit `9342b9c` |
| **Phase 2** | Public Website | Completed | Commit `baf71e5` |
| **Phase 3** | Authentication & Admin Dashboard | Completed | Commit `61ec848` |
| **Phase 4** | CMS & Visual Page Builder | Completed | Commit `41e02b8` |
| **Phase 5** | Inquiry Management & CRM | Completed | `submitInquiry` Cloud Function (validation, honeypot, rate-limit, duplicate protection, in-app notification), `ContactForm` backend integration, `/admin/inquiries` CRM (summary cards, search, filters, pagination, responsive mobile cards), `InquiryDetailPanel` (status, priority, assignment, follow-up, private notes, activity history), CSV export with formula-injection protection, Dashboard real inquiry stats, hardened `firestore.rules`, and Vitest CRM tests |
| **Phase 6** | Email Automation & Notifications | Pending | — |
| **Phase 7** | Security Hardening | Pending | — |
| **Phase 8** | Testing & Production Deployment | Pending | — |

---

## Phase 5 Checklist
- [x] Push Phase 4 commit (`41e02b8`) to `origin/main` and verify remote
- [x] Implement `submitInquiry` Cloud Function (`functions/src/index.js`) with server validation, honeypot check, rate limiting (`inquiryRateLimits`), duplicate detection, and in-app notifications
- [x] Connect public `ContactForm` to `submitInquiry` with preferred contact method and accessible loading/error/success states
- [x] Build `/admin/inquiries` CRM (`InquiriesPage.jsx`) with summary cards, search, status/priority/service/date filters, sorting, pagination, and responsive mobile cards
- [x] Build `InquiryDetailPanel.jsx` with status, priority, team assignment, follow-up date, private internal notes (`inquiries/{id}/notes`), and activity history (`inquiries/{id}/activity`)
- [x] Implement CSV export (`generateInquiriesCsv`) with formula-injection protection (`escapeCsvCell`)
- [x] Connect `AdminDashboardPage` to real Firestore inquiry statistics
- [x] Harden `firestore.rules` for `inquiries/{id}/activity` and `inquiryRateLimits`
- [x] Add Vitest CRM & security tests (`tests/InquiriesCrm.test.jsx`) and run `lint`, `test`, `build`
