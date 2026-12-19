/**
 * Firebase Admin Module
 * 
 * Server-side only. Uses Firebase Admin SDK with service account credentials.
 * Never import this in client components — it exposes private keys.
 * 
 * Import via: (only in Next.js server components, API routes, or edge functions)
 *   import { adminAuth, adminFirestore, adminStorage } from '@/lib/firebase-admin'
 * 
 * These credentials must be set as environment variables and NEVER committed
 * to version control. Use Vercel/Netlify/GitHub Secrets or similar.
 */

import { 
  initializeApp,
  cert 
} from 'firebase-admin/app';
import { 
  getAuth, 
  verifySessionCookie,
  getUser,
  createCustomToken,
  deleteUser 
} from 'firebase/auth';
import { 
  getFirestore,
  doc,
  collection 
} from 'firebase/firestore';
import { 
  getStorage 
} from 'firebase/storage';
import type { UserRecord } from 'firebase/auth';

// Load Firebase Admin config from environment variables
// These should be set via secret management — never in .env.local or git
const adminConfig = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  // The private key must have escaped newlines for JSON/env compatibility
  privateKey: process.env.FIREBASE_PRIVATE_KEY 
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    : undefined,
};

if (!adminConfig.projectId || !adminConfig.clientEmail || !adminConfig.privateKey) {
  console.warn('[Firebase Admin] Missing admin credentials. Server-side features disabled. ' +
    'Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY in environment.');
}

// Initialize Admin SDK only once
let adminApp: ReturnType<typeof initializeApp>;

try {
  adminApp = initializeApp({
    credential: cert(adminConfig as any),
  });
} catch (error) {
  // App already initialized or config error
  console.error('[Firebase Admin] Initialization error:', error);
  adminApp = initializeApp({
    credential: cert(adminConfig as any),
  });
}

export const adminAuth = getAuth(adminApp);
export const adminFirestore = getFirestore(adminApp);
export const adminStorage = getStorage(adminApp);

/**
 * Verify Firebase session cookie (used in API routes / server components)
 * @param idToken - Firebase ID token from client
 * @returns Decoded user UID if valid
 */
export async function verifyAdminSession(idToken: string) {
  try {
    const decoded = await adminAuth.verifySessionCookie(idToken, true /* auto verified */);
    return decoded.uid;
  } catch (error) {
    console.warn('[Firebase Admin] Invalid session cookie:', error);
    return null;
  }
}

/**
 * Get full user record by UID
 * @param uid - Firebase user UID
 * @returns UserRecord with profile data
 */
export async function fetchUserRecord(uid: string): Promise<UserRecord> {
  try {
    return await adminAuth.getUser(uid);
  } catch (error) {
    console.error('[Firebase Admin] Error fetching user:', error);
    throw error;
  }
}

/**
 * Create custom auth token for backend sessions
 * @param uid - Firebase user UID
 * @param additionalClaims - Optional custom claims
 * @returns Custom JWT token
 */
export async function generateCustomToken(uid: string, additionalClaims?: Record<string, any>): Promise<string> {
  try {
    return await adminAuth.createCustomToken(uid, additionalClaims);
  } catch (error) {
    console.error('[Firebase Admin] Error creating custom token:', error);
    throw error;
  }
}

/**
 * Delete user from Firebase Auth
 * @param uid - Firebase user UID
 */
export async function removeUser(uid: string): Promise<void> {
  try {
    await adminAuth.deleteUser(uid);
  } catch (error) {
    console.error('[Firebase Admin] Error deleting user:', error);
    throw error;
  }
}

/**
 * Subcollection reference for user practice data (admin)
 * @param uid - Firebase user UID
 * @param lessonId - Lesson identifier
 * @returns Firestore document reference
 */
export const adminUserPracticeRef = (uid: string, lessonId: string) =>
  doc(collection(adminFirestore, 'users', uid, 'learning', 'practice'), lessonId);

/**
 * Subcollection reference for user quiz data (admin)
 * @param uid - Firebase user UID
 * @param lessonId - Lesson identifier
 * @returns Firestore document reference
 */
export const adminUserQuizRef = (uid: string, lessonId: string) =>
  doc(collection(adminFirestore, 'users', uid, 'learning', 'quizzes'), lessonId);

/**
 * Subcollection reference for user activity (admin)
 * @param uid - Firebase user UID
 * @returns Firestore collection reference
 */
export const adminUserActivityCollection = (uid: string) =>
  collection(adminFirestore, 'users', uid, 'activity');