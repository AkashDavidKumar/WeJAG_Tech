import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, isFirebaseConfigured, storage } from './config';
import { validatePageSections } from '@/features/page-builder/blockRegistry';
import { validateMediaFile } from '@/utils/cmsValidation';

const NOT_CONFIGURED_MSG =
  'Firebase is not configured. Add VITE_FIREBASE_* keys in .env.local for persistent CMS storage.';

function assertDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error(NOT_CONFIGURED_MSG);
  }
  return db;
}

export async function listPages() {
  const firestore = assertDb();
  const q = query(collection(firestore, 'pages'), orderBy('updatedAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getPageById(pageId) {
  const firestore = assertDb();
  const snap = await getDoc(doc(firestore, 'pages', pageId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function getPublishedPageBySlug(slug) {
  if (!isFirebaseConfigured || !db) return null;
  const q = query(
    collection(db, 'pages'),
    where('status', '==', 'published'),
    where('slug', '==', slug),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() };
}

export async function savePageDraft(pageData, actorUid) {
  const firestore = assertDb();
  const cleanSections = validatePageSections(pageData.sections);
  const payload = {
    title: String(pageData.title || 'Untitled Page').trim(),
    slug: String(pageData.slug || '').trim().toLowerCase(),
    status: pageData.status === 'archived' ? 'archived' : 'draft',
    isHomepage: Boolean(pageData.isHomepage),
    sections: cleanSections,
    seo: {
      title: pageData.seo?.title || pageData.title || '',
      description: pageData.seo?.description || '',
    },
    updatedBy: actorUid || null,
    updatedAt: serverTimestamp(),
  };

  if (pageData.id) {
    await updateDoc(doc(firestore, 'pages', pageData.id), payload);
    return pageData.id;
  }

  const created = await addDoc(collection(firestore, 'pages'), {
    ...payload,
    createdAt: serverTimestamp(),
    publishedAt: null,
  });
  return created.id;
}

export async function publishPage(pageId, pageData, actorUid) {
  const firestore = assertDb();
  const cleanSections = validatePageSections(pageData.sections);
  const pageRef = doc(firestore, 'pages', pageId);

  const existingVersions = await listPageVersions(pageId);
  const nextVersionNumber =
    existingVersions.length > 0 ? (existingVersions[0].versionNumber || 0) + 1 : 1;

  const batch = writeBatch(firestore);
  const versionRef = doc(collection(firestore, 'pageVersions'));

  batch.set(versionRef, {
    pageId,
    versionNumber: nextVersionNumber,
    snapshot: {
      title: pageData.title,
      slug: pageData.slug,
      sections: cleanSections,
      seo: pageData.seo || {},
    },
    changedBy: actorUid || null,
    changedAt: serverTimestamp(),
  });

  batch.update(pageRef, {
    title: String(pageData.title || 'Untitled Page').trim(),
    slug: String(pageData.slug || '').trim().toLowerCase(),
    status: 'published',
    isHomepage: Boolean(pageData.isHomepage),
    sections: cleanSections,
    seo: {
      title: pageData.seo?.title || pageData.title || '',
      description: pageData.seo?.description || '',
    },
    updatedBy: actorUid || null,
    updatedAt: serverTimestamp(),
    publishedAt: serverTimestamp(),
  });

  await batch.commit();
  return nextVersionNumber;
}

export async function updatePageStatus(pageId, status, actorUid) {
  const firestore = assertDb();
  if (!['draft', 'archived'].includes(status)) {
    throw new Error('Use publishPage() to publish.');
  }
  await updateDoc(doc(firestore, 'pages', pageId), {
    status,
    updatedBy: actorUid || null,
    updatedAt: serverTimestamp(),
  });
}

export async function deletePage(pageId) {
  const firestore = assertDb();
  await deleteDoc(doc(firestore, 'pages', pageId));
}

export async function duplicatePage(page, actorUid) {
  return savePageDraft(
    {
      title: `${page.title} (Copy)`,
      slug: `${page.slug}-copy-${Date.now().toString().slice(-4)}`,
      status: 'draft',
      isHomepage: false,
      sections: page.sections || [],
      seo: page.seo || {},
    },
    actorUid
  );
}

export async function listPageVersions(pageId) {
  const firestore = assertDb();
  const q = query(
    collection(firestore, 'pageVersions'),
    where('pageId', '==', pageId),
    orderBy('versionNumber', 'desc'),
    limit(20)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getSiteSettings() {
  if (!isFirebaseConfigured || !db) return null;
  const snap = await getDoc(doc(db, 'siteSettings', 'global'));
  return snap.exists() ? snap.data() : null;
}

export async function saveThemeSettings(theme, actorUid) {
  const firestore = assertDb();
  await setDoc(
    doc(firestore, 'siteSettings', 'global'),
    {
      theme,
      updatedBy: actorUid || null,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function saveNavigationSettings(navigation, actorUid) {
  const firestore = assertDb();
  await setDoc(
    doc(firestore, 'siteSettings', 'global'),
    {
      navigation,
      updatedBy: actorUid || null,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function uploadCmsMedia(file, altText = '', actorUid = null) {
  const firestore = assertDb();
  if (!storage) throw new Error(NOT_CONFIGURED_MSG);
  const check = validateMediaFile(file);
  if (!check.valid) throw new Error(check.error);

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `media/cms/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, file, { contentType: file.type });
  const downloadUrl = await getDownloadURL(storageRef);

  const metaRef = await addDoc(collection(firestore, 'media'), {
    fileName: safeName,
    storagePath,
    downloadUrl,
    mimeType: file.type,
    size: file.size,
    altText: altText.trim(),
    folder: 'cms',
    uploadedBy: actorUid,
    uploadedAt: serverTimestamp(),
  });

  return { id: metaRef.id, downloadUrl, storagePath, altText: altText.trim() };
}
