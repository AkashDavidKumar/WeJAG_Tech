import {
  browserLocalPersistence,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './config';

const NOT_CONFIGURED_ERROR =
  'Firebase is not configured. Add your VITE_FIREBASE_* keys to .env.local to enable authentication.';

export async function loginWithEmail(email, password) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error(NOT_CONFIGURED_ERROR);
  }
  await setPersistence(auth, browserLocalPersistence);
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function logoutUser() {
  if (!isFirebaseConfigured || !auth) {
    return;
  }
  await signOut(auth);
}

export async function requestPasswordReset(email) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error(NOT_CONFIGURED_ERROR);
  }
  await sendPasswordResetEmail(auth, email);
}

export async function resendVerificationEmail(user) {
  if (!isFirebaseConfigured || !auth || !user) {
    throw new Error(NOT_CONFIGURED_ERROR);
  }
  await sendEmailVerification(user);
}

export async function getUserClaimsRole(user, forceRefresh = false) {
  if (!user) return null;
  const tokenResult = await user.getIdTokenResult(forceRefresh);
  return tokenResult?.claims?.role || null;
}

export function subscribeToAuthState(callback) {
  if (!isFirebaseConfigured || !auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export function mapAuthError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes or reset your password.';
    case 'auth/user-disabled':
      return 'This account has been suspended. Contact the WeJAG Owner or Admin.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Firebase. Please check your connection.';
    default:
      return error?.message || 'Authentication failed. Please try again.';
  }
}
