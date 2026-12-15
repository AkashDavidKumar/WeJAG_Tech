import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { db, functions, isFirebaseConfigured } from './config';

const NOT_CONFIGURED_MSG =
  'Firebase is not configured. Add VITE_FIREBASE_* keys in .env.local to submit or manage live inquiries.';

function assertDb() {
  if (!isFirebaseConfigured || !db) {
    throw new Error(NOT_CONFIGURED_MSG);
  }
  return db;
}

export async function submitPublicInquiry(payload) {
  if (!isFirebaseConfigured || !functions) {
    throw new Error(NOT_CONFIGURED_MSG);
  }
  const fn = httpsCallable(functions, 'submitInquiry');
  const result = await fn(payload);
  return result.data;
}

export function subscribeToInquiries(onData, onError) {
  if (!isFirebaseConfigured || !db) {
    onData([]);
    return () => {};
  }
  const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export function computeInquiryStats(inquiries = []) {
  return {
    total: inquiries.length,
    newCount: inquiries.filter((i) => i.status === 'new').length,
    inProgressCount: inquiries.filter((i) => i.status === 'in_progress').length,
    completedCount: inquiries.filter((i) => i.status === 'completed').length,
  };
}

export async function updateInquiryFields(inquiryId, updates, actor) {
  const firestore = assertDb();
  const ref = doc(firestore, 'inquiries', inquiryId);
  await updateDoc(ref, {
    ...updates,
    updatedAt: serverTimestamp(),
  });

  const changedKeys = Object.keys(updates).join(', ');
  await addDoc(collection(firestore, 'inquiries', inquiryId, 'activity'), {
    action: 'updated',
    summary: `Updated ${changedKeys}`,
    actorUid: actor?.uid || null,
    actorEmail: actor?.email || 'system',
    createdAt: serverTimestamp(),
  });
}

export function subscribeToInquiryNotes(inquiryId, onData, onError) {
  if (!isFirebaseConfigured || !db || !inquiryId) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, 'inquiries', inquiryId, 'notes'),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => onError && onError(err)
  );
}

export async function addInquiryNote(inquiryId, text, actor) {
  const firestore = assertDb();
  const cleanText = String(text || '').trim();
  if (!cleanText) throw new Error('Note cannot be empty.');

  await addDoc(collection(firestore, 'inquiries', inquiryId, 'notes'), {
    text: cleanText,
    authorUid: actor?.uid || null,
    authorEmail: actor?.email || 'Team Member',
    createdAt: serverTimestamp(),
  });

  await addDoc(collection(firestore, 'inquiries', inquiryId, 'activity'), {
    action: 'note_added',
    summary: 'Added an internal note',
    actorUid: actor?.uid || null,
    actorEmail: actor?.email || 'Team Member',
    createdAt: serverTimestamp(),
  });
}

export function subscribeToInquiryActivity(inquiryId, onData, onError) {
  if (!isFirebaseConfigured || !db || !inquiryId) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, 'inquiries', inquiryId, 'activity'),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => onError && onError(err)
  );
}

export async function listAssignableTeamMembers() {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(collection(db, 'teamMembers'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((m) => m.status !== 'suspended');
}
