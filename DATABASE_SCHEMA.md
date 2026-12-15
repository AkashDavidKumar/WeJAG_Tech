# WeJAG Technologies — Firestore & Storage Schema

## 1. Firestore Collections

### `siteSettings` (Document: `global`)
- `company`: `{ name, tagline, description, email, phone, address, foundingTeamNote }`
- `branding`: `{ logoUrl, faviconUrl }`
- `theme`: `{ mode, colors: {...}, typography: {...}, layout: {...} }`
- `navigation`: `{ headerLinks: [...], footerLinks: [...] }`
- `seo`: `{ defaultTitle, titleTemplate, defaultDescription, ogImage, robotsTxt }`
- `socialLinks`: `{ github, linkedin, x, instagram }`
- `maintenanceMode`: `boolean`
- `notifications`: `{ companyInquiryEmail, senderName }`
- `updatedAt`: `timestamp`

### `pages`
- `title`: `string`
- `slug`: `string` (unique, indexed)
- `status`: `'draft' | 'published'`
- `sections`: `Array<BlockObject>` (`id`, `type`, `order`, `visible`, `content`, `styles`, `responsive`)
- `seo`: `{ title, description, ogTitle, ogImage, canonicalUrl }`
- `createdAt`: `timestamp`
- `updatedAt`: `timestamp`
- `publishedAt`: `timestamp | null`

### `pageVersions`
- `pageId`: `string`
- `versionNumber`: `number`
- `snapshot`: `object` (full page state)
- `changedBy`: `string` (UID)
- `changedAt`: `timestamp`

### `services`
- `title`: `string`
- `slug`: `string`
- `category`: `'web' | 'mobile' | 'network' | 'training'`
- `shortDescription`: `string`
- `description`: `string`
- `icon`: `string`
- `imageUrl`: `string`
- `enabled`: `boolean`
- `featured`: `boolean`
- `displayOrder`: `number`
- `seo`: `{ title, description }`
- `updatedAt`: `timestamp`

### `projects`
- `title`: `string`
- `slug`: `string`
- `description`: `string`
- `category`: `string`
- `technologies`: `Array<string>`
- `thumbnailUrl`: `string`
- `gallery`: `Array<{ url, alt }>`
- `liveUrl`: `string`
- `githubUrl`: `string`
- `featured`: `boolean`
- `status`: `'draft' | 'published'`
- `isDemo`: `boolean`
- `createdAt`: `timestamp`
- `updatedAt`: `timestamp`

### `teamMembers`
*(Never store passwords in Firestore)*
- `uid`: `string` (Firebase Auth UID)
- `name`: `string`
- `email`: `string`
- `role`: `'owner' | 'admin' | 'editor' | 'sales' | 'viewer'`
- `permissions`: `Array<string>`
- `status`: `'invited' | 'active' | 'suspended'`
- `invitedBy`: `string`
- `invitedAt`: `timestamp`
- `createdAt`: `timestamp`

### `inquiries`
- `name`: `string`
- `email`: `string`
- `phone`: `string`
- `service`: `string`
- `budget`: `string`
- `message`: `string`
- `status`: `'new' | 'contacted' | 'in_progress' | 'waiting_for_customer' | 'completed' | 'rejected' | 'spam'`
- `priority`: `'low' | 'medium' | 'high' | 'urgent'`
- `assignedTo`: `string | null` (UID)
- `source`: `string`
- `createdAt`: `timestamp`
- `updatedAt`: `timestamp`
- **Subcollection `inquiries/{id}/notes`**: `{ authorUid, authorName, text, createdAt }` (strictly private to authenticated team members).

### `notifications`
- `type`: `'new_inquiry' | 'inquiry_assigned' | 'inquiry_updated' | 'team_invite' | 'system'`
- `title`: `string`
- `message`: `string`
- `recipientUids`: `Array<string>`
- `relatedInquiryId`: `string | null`
- `readBy`: `Array<string>`
- `createdAt`: `timestamp`

### `fcmTokens` (or `teamMembers/{uid}/devices`)
- `uid`: `string`
- `token`: `string`
- `deviceInfo`: `string`
- `updatedAt`: `timestamp`

### `testimonials`
- `customerName`: `string`
- `designation`: `string`
- `review`: `string`
- `rating`: `number` (1-5)
- `published`: `boolean`
- `order`: `number`

### `media`
- `fileName`: `string`
- `storagePath`: `string`
- `downloadUrl`: `string`
- `mimeType`: `string`
- `size`: `number`
- `altText`: `string`
- `folder`: `string`
- `uploadedBy`: `string` (UID)
- `uploadedAt`: `timestamp`

### `auditLogs`
- `actorUid`: `string`
- `action`: `string`
- `entityType`: `string`
- `entityId`: `string`
- `summary`: `string`
- `timestamp`: `timestamp`

---

## 2. Firebase Storage Structure
- `/media/{folder}/{timestamp}_{filename}` — Publicly readable website assets; writable only by `owner`, `admin`, `editor` with strict MIME type (`image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`) and size (`<= 5MB`) rules.
