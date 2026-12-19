/**
 * Firebase Client Module
 * 
 * Browser-safe Firebase initialization. Uses environment variables with
 * NEXT_PUBLIC_ prefix. Never exposes Admin SDK credentials to the client.
 * 
 * Import via: import { auth, db, storage } from '@/lib/firebase-client'
 */

import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as authSignOut,
  onAuthStateChanged,
  User 
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection,
  query,
  where,
  onSnapshot 
} from 'firebase/firestore';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';
import { initializeApp } from 'firebase/app';
import type { User as FirebaseUser } from 'firebase/auth';

// Validate environment variables are present
const missingVars = [];
if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) missingVars.push('NEXT_PUBLIC_FIREBASE_API_KEY');
if (!process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN) missingVars.push('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN');
if (!process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID) missingVars.push('NEXT_PUBLIC_FIREBASE_PROJECT_ID');
if (!process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET) missingVars.push('NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET');
if (!process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID) missingVars.push('NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID');
if (!process.env.NEXT_PUBLIC_FIREBASE_APP_ID) missingVars.push('NEXT_PUBLIC_FIREBASE_APP_ID');
if (!process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID) missingVars.push('NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID');

if (missingVars.length > 0) {
  console.warn(`[Firebase Client] Missing env vars: ${missingVars.join(', ')}. ` +
    `Client-side auth will be disabled. Set NEXT_PUBLIC_ env vars in .env.local`);
}

// Initialize Firebase app with client config only
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const app = initializeApp(firebaseConfig);

// Export initialized services (browser-safe only)
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Export commonly used functions/types
export { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection,
  query,
  where,
  onSnapshot,
  getStorage,
  ref,
  uploadString,
  getDownloadURL,
  FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  authSignOut,
  onAuthStateChanged 
};

/**
 * Helper: Get user document reference from Firestore
 * @param uid - Firebase user UID
 * @returns Firestore document reference
 */
export const userDocRef = (uid: string) => doc(db, 'users', uid);

/**
 * Helper: Subcollection reference for user practice data
 * @param uid - Firebase user UID
 * @param lessonId - Lesson identifier
 * @returns Firestore document reference
 */
export const userPracticeRef = (uid: string, lessonId: string) =>
  doc(collection(db, 'users', uid, 'learning', 'practice'), lessonId);

/**
 * Helper: Subcollection reference for user quiz data
 * @param uid - Firebase user UID
 * @param lessonId - Lesson identifier
 * @returns Firestore document reference
 */
export const userQuizRef = (uid: string, lessonId: string) =>
  doc(collection(db, 'users', uid, 'learning', 'quizzes'), lessonId);

/**
 * Helper: Subcollection reference for user activity log
 * @param uid - Firebase user UID
 * @returns Firestore collection reference
 */
export const userActivityCollection = (uid: string) =>
  collection(db, 'users', uid, 'activity');