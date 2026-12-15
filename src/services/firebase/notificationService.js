import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import { app, db, isFirebaseConfigured } from './config';

export const DEFAULT_NOTIFICATION_PREFS = {
  emailEnabled: true,
  pushEnabled: false,
  newInquiryAlerts: true,
  assignmentAlerts: true,
  systemAlerts: true,
};

export function subscribeToNotifications(uid, onData, onError) {
  if (!isFirebaseConfigured || !db || !uid) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, 'notifications'),
    where('recipientUids', 'array-contains', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    (err) => onError && onError(err)
  );
}

export async function markNotificationRead(notificationId, uid) {
  if (!isFirebaseConfigured || !db || !uid) return;
  await updateDoc(doc(db, 'notifications', notificationId), {
    readBy: arrayUnion(uid),
  });
}

export async function markAllNotificationsRead(notifications = [], uid) {
  if (!isFirebaseConfigured || !db || !uid) return;
  const unread = notifications.filter((n) => !(n.readBy || []).includes(uid));
  if (unread.length === 0) return;
  const batch = writeBatch(db);
  unread.forEach((n) => {
    batch.update(doc(db, 'notifications', n.id), { readBy: arrayUnion(uid) });
  });
  await batch.commit();
}

export async function getNotificationPreferences(uid) {
  if (!isFirebaseConfigured || !db || !uid) return DEFAULT_NOTIFICATION_PREFS;
  const snap = await getDoc(doc(db, 'notificationPreferences', uid));
  return snap.exists()
    ? { ...DEFAULT_NOTIFICATION_PREFS, ...snap.data() }
    : DEFAULT_NOTIFICATION_PREFS;
}

export async function saveNotificationPreferences(uid, prefs) {
  if (!isFirebaseConfigured || !db || !uid) {
    throw new Error('Firebase is not configured.');
  }
  await setDoc(
    doc(db, 'notificationPreferences', uid),
    {
      ...DEFAULT_NOTIFICATION_PREFS,
      ...prefs,
      uid,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function registerFcmDeviceToken(uid) {
  if (!isFirebaseConfigured || !app || !db || !uid) {
    throw new Error('Firebase is not configured.');
  }
  const supported = await isSupported();
  if (!supported || typeof Notification === 'undefined') {
    throw new Error('Push notifications are not supported in this browser.');
  }
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('Browser notification permission was denied.');
  }
  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
  if (!vapidKey) {
    throw new Error('VITE_FIREBASE_VAPID_KEY is not configured in .env.local.');
  }

  const registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js');
  const messaging = getMessaging(app);
  const token = await getToken(messaging, { vapidKey, serviceWorkerRegistration: registration });
  if (!token) {
    throw new Error('Unable to generate FCM device token.');
  }

  const tokenDocId = `${uid}_${token.slice(-16).replace(/[^a-zA-Z0-9_-]/g, '')}`;
  await setDoc(
    doc(db, 'fcmTokens', tokenDocId),
    {
      uid,
      token,
      userAgent: navigator.userAgent.slice(0, 120),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  return token;
}

export async function subscribeForegroundPush(callback) {
  if (!isFirebaseConfigured || !app) return () => {};
  const supported = await isSupported();
  if (!supported) return () => {};
  const messaging = getMessaging(app);
  return onMessage(messaging, callback);
}
