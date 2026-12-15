# WeJAG Technologies — Development Progress

## Current Phase: Phase 4 — CMS & Visual Page Builder (Completed)
**Next Phase:** Phase 5 — Inquiry Management & CRM (Awaiting Approval)

| Phase | Description | Status | Notes |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Project Foundation | Completed | Commit `9342b9c` |
| **Phase 2** | Public Website | Completed | Commit `baf71e5` |
| **Phase 3** | Authentication & Admin Dashboard | Completed | Commit `61ec848` |
| **Phase 4** | CMS & Visual Page Builder | Completed | Pages Manager (`/admin/pages`), 3-panel Visual Drag-and-Drop Page Builder (`/admin/page-builder`, `/admin/pages/:id/edit`) with 14 validated blocks, Desktop/Tablet/Mobile & Live Preview, Draft/Publish/Archive/Version History (`pageVersions`), Global Theme Editor (`/admin/theme-editor`), Navigation Manager (`/admin/navigation`), Media upload foundation, dynamic published CMS pages (`/:slug`), and Vitest CMS suites |
| **Phase 5** | Inquiry Management & CRM | Pending | — |
| **Phase 6** | Email Automation & Notifications | Pending | — |
| **Phase 7** | Security Hardening | Pending | — |
| **Phase 8** | Testing & Production Deployment | Pending | — |

---

## Phase 4 Checklist
- [x] Build structured 14-block registry & JSON validation (`src/features/page-builder/blockRegistry.js`, `BlockRenderer.jsx`)
- [x] Build Firestore CMS service (`src/services/firebase/cmsService.js`) for `pages`, `pageVersions`, `siteSettings/global`, and `media`
- [x] Build Page Management (`/admin/pages`) with create, search, status filter, duplicate, and permission-gated delete
- [x] Build 3-panel Visual Page Builder (`/admin/page-builder`, `/admin/pages/:id/edit`) with drag-and-drop, Desktop/Tablet/Mobile preview, unsaved warning, Draft/Publish, and Version History restore
- [x] Build Global Theme Editor (`/admin/theme-editor`) with presets, colors, typography, layout controls, and CSS variable propagation
- [x] Build Navigation Manager (`/admin/navigation`) with URL safety validation and live Navbar/Footer sync
- [x] Connect public dynamic routes (`/:slug`) to published CMS pages only (drafts return 404)
- [x] Tighten `firestore.rules` (`pageVersions` create restricted to `admin`/`owner`) and update `firestore.indexes.json`
- [x] Add Vitest tests (`tests/cmsValidation.test.js`, `tests/CmsBuilder.test.jsx`)
- [x] Verify `npm run lint`, `npm test`, and `npm run build`
