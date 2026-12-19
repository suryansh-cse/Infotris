/**
 * useUserState — React Hook for Firebase Auth + Firestore user state
 * 
 * Handles auth state changes and loads user document from Firestore.
 * Provides typed user data and loading/error states for use in React components
 * and Next.js server components.
 * 
 * Usage:
 *   const { user, isLoading, error, stats } = useUserState();
 *   if (isLoading) return <Spinner />;
 *   if (error) return <Error fallback />;
 *   // otherwise use stats, user, etc.
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  onAuthStateChanged, 
  User as FirebaseUser,
  signOut as authSignOut 
} from 'firebase/auth';
import { 
  getDoc, 
  setDoc,
  doc 
} from 'firebase/firestore';
import { auth, userDocRef } from '@/lib/firebase-client';
import { withTimeout } from '@/utils/withTimeout';

interface UserState {
  isLoading: boolean;
  user: FirebaseUser | null;
  error: string | null;
  uid: string | null;
  profile: {
    displayName: string | null;
    email: string | null;
    avatarUrl: string | null;
    bannerUrl: string | null;
    bio: string | null;
    college: string | null;
    ai_companion: 'nova' | 'byte' | 'axis' | null;
    currentTrail: string | null;
    currentLesson: string | null;
  } | null;
  stats: {
    level: number;
    xp: number;
    streak: number;
    coins: number;
  } | null;
}

interface UseUserStateReturn extends UserState {
  signOut: () => Promise<void>;
}

export const useUserState = (): UseUserStateReturn => {
  const [state, setState] = useState<UserState>({
    isLoading: true,
    user: null,
    error: null,
    uid: null,
    profile: null,
    stats: null,
  });

  // Initialize auth state and load user data
  useEffect(() => {
    if (!auth) {
      console.warn('[useUserState] Firebase auth not initialized');
      setState(prev => ({ ...prev, isLoading: false }));
      return;
    }

    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Load user document from Firestore with timeout
          const userDoc = await withTimeout(
            getDoc(userDocRef(user.uid)),
            5000,
            'Firestore read timeout in useUserState'
          );

          if (userDoc.exists()) {
            const data = userDoc.data();
            setState({
              isLoading: false,
              user,
              error: null,
              uid: user.uid,
              profile: {
                displayName: data.profile?.displayName ?? user.displayName ?? null,
                email: data.profile?.email ?? user.email ?? null,
                avatarUrl: data.profile?.avatarUrl ?? null,
                bannerUrl: data.profile?.bannerUrl ?? null,
                bio: data.profile?.bio ?? null,
                college: data.profile?.college ?? null,
                ai_companion: data.profile?.ai_companion ?? null,
                currentTrail: data.profile?.currentTrail ?? null,
                currentLesson: data.profile?.currentLesson ?? null,
              },
              stats: {
                level: data.stats?.level ?? 1,
                xp: data.stats?.xp ?? 0,
                streak: data.stats?.streak ?? 0,
                coins: data.stats?.coins ?? 0,
              },
            });
          } else {
            // New user — write defaults
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const _ = setDoc(userDocRef(user.uid), createDefaultUserStateValue, { merge: true });
            setState({
              isLoading: false,
              user,
              error: null,
              uid: user.uid,
              profile: createDefaultUserStateValue.profile,
              stats: createDefaultUserStateValue.stats,
            });
          }
        } catch (err) {
          console.error('[useUserState] Error loading user data:', err);
          setState({
            isLoading: false,
            user,
            error: 'Failed to load profile. Using defaults.',
            uid: user.uid,
            profile: createDefaultUserStateValue.profile,
            stats: createDefaultUserStateValue.stats,
          });
        }
      } else {
        // User signed out — reset state
        setState({
          isLoading: false,
          user: null,
          error: null,
          uid: null,
          profile: null,
          stats: null,
        });
      }
    });

    return () => {
      unsub();
    };
  }, []); // Empty deps — effect runs once on mount

  // Sign out helper
  const signOut = useCallback(async () => {
    try {
      await authSignOut(auth);
      // Reset local state after sign out
      setState({
        isLoading: true,
        user: null,
        error: null,
        uid: null,
        profile: null,
        stats: null,
      });
    } catch (err) {
      console.error('[useUserState] Sign out error:', err);
      throw err;
    }
  }, []);

  return {
    isLoading: state.isLoading,
    user: state.user,
    error: state.error,
    uid: state.uid,
    profile: state.profile,
    stats: state.stats,
    signOut,
  };
};

/** Default user state value for new users */
const createDefaultUserStateValue = {
  profile: {
    displayName: '',
    email: '',
    joinedAt: new Date().toISOString(),
    avatarUrl: null as null,
    bannerUrl: null as null,
    bio: null as null,
    college: null as null,
    ai_companion: 'nova' as 'nova' | 'byte' | 'axis',
    trails: ['python'],
    currentTrail: 'python',
    currentLesson: '01-intro',
  },
  stats: {
    level: 1,
    xp: 0,
    streak: 0,
    coins: 0,
  },
  learning: {
    currentTrail: 'python',
    currentLesson: '01-intro',
    progress: { completedItems: [] },
    practice: {} as { [key: string]: boolean },
    quizzes: {} as { [key: string]: boolean },
  },
  missions: {
    weeklyGoals: {
      'python-lessons': false,
      'build-project': false,
      'github-page': false,
    },
    completed: [] as string[],
  },
  achievements: [] as string[],
  activity: [] as { timestamp: Date; type: string; label: string }[],
};