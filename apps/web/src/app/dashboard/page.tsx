/**
 * Dashboard — Infotris 2.0
 * 
 * Protected dashboard rendered after user authentication.
 * Displays user profile, statistics, and learning progress.
 * 
 * Auth: Uses Firebase onAuthStateChanged + Firestore user document.
 * Data compatibility: Reads existing users/{uid} doc; writes merge patches
 *                only for missing fields — never overwrites existing progress.
 * 
 * TODO: Phase 2+ — expand with course navigation, practice, AI companions.
 */

import { useState, useEffect } from 'react';
import { useUserState } from '@/hooks/useUserState';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth } from '@/lib/firebase-client';
import { withTimeout } from '@/utils/withTimeout';
import { useRouter } from 'next/navigation';

export const DashboardPage = () => {
  const { user, isLoading: hookLoading, error: hookError, stats: hookStats } =
    useUserState();

  const router = useRouter();

  // Firestore state managed in a local effect
  const [profile, setProfile] = useState<
    | {
        displayName: string | null;
        email: string | null;
        avatarUrl: string | null;
        currentTrail: string | null;
        currentLesson: string | null;
      }
    | null
  >(null);
  const [stats, setStats] = useState<
    | {
        level: number;
        xp: number;
        streak: number;
        coins: number;
      }
    | null
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) {
      router.replace('/auth/signup');
      return;
    }

    ;(async () => {
      try {
        const firebaseApp = await import('firebase/app');
        const app = {
          apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
          authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
          storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
          messagingSenderId:
            process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
          appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
          measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
        };
        const initializeApp = firebaseApp.initializeApp(app);
        const { getFirestore } = await import('firebase/firestore');
        const db = getFirestore(initializeApp);

        const userDoc = await withTimeout(
          getDoc(doc(db, 'users', user.uid)),
          5000,
          'Firestore read timeout'
        );

        if (userDoc.exists()) {
          const data = userDoc.data();

          // Profile — preserve existing, fill missing defaults
          setProfile({
            displayName:
              data.profile?.displayName ??
              user.displayName ??
              user.email?.split('@')[0] ?? null,
            email: data.profile?.email ?? user.email ?? null,
            avatarUrl:
              data.profile?.avatarUrl ?? user.photoURL ?? null,
            currentTrail: data.profile?.currentTrail ?? 'python' ?? null,
            currentLesson: data.profile?.currentLesson ?? '01-intro' ?? null,
          });

          // Stats — preserve existing progress, never overwrite
          setStats({
            level: data.stats?.level ?? hookStats?.level ?? 1,
            xp: data.stats?.xp ?? hookStats?.xp ?? 0,
            streak: data.stats?.streak ?? hookStats?.streak ?? 0,
            coins: data.stats?.coins ?? hookStats?.coins ?? 0,
          });
        } else {
          // New user — write defaults
          const defaultData = {
            profile: {
              displayName: user.displayName || user.email?.split('@')[0],
              email: user.email,
              avatarUrl: user.photoURL,
              bio: null,
              currentTrail: 'python',
              currentLesson: '01-intro',
            },
            stats: {
              level: 1,
              xp: 0,
              streak: 0,
              coins: 0,
            },
          };

          await withTimeout(
            // @ts-ignore - setDoc signature varies by Firebase type definitions
            setDoc(doc(db, 'users', user.uid), defaultData, { merge: true }),
            5000
          );

          setProfile({
            displayName: (user.displayName || user.email?.split('@')[0]) ?? null,
            email: user.email ?? null,
            avatarUrl: user.photoURL ?? null,
            currentTrail: 'python',
            currentLesson: '01-intro',
          });

          setStats({
            level: 1,
            xp: 0,
            streak: 0,
            coins: 0,
          });
        }
        setLoaded(true);
      } catch (err: any) {
        console.error('[Dashboard] Error:', err);
        setError('Failed to load profile. Your progress is safe.');
        setLoaded(true);
      }
    })();
  }, [user]);

  // If the hook is still loading, show spinner
  if (hookLoading || !loaded) {
    return (
      <section className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full border-4 border-current border-t-transparent w-12 h-12 mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </section>
    );
  }

  // If there's an error from the hook, show it
  if (hookError && !error) {
    return (
      <section className="min-h-screen flex items-center justify-center">
        <div className="text-center text-red-600">
          <p>{hookError}</p>
          <button onClick={() => window.location.reload()} className="mt-2 text-sm underline">
            Retry
          </button>
        </div>
      </section>
    );
  }

  // If data isn't loaded yet, show minimal state
  if (!profile || !stats) {
    return (
      <section className="min-h-screen p-8 text-center">
        <h1 className="text-2xl font-bold">Welcome Back</h1>
        <p className="text-gray-600 mt-4">
          Your dashboard is loading. Please wait a moment.
        </p>
      </section>
    );
  }

  return (
    <section className="bg-gray-50 min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <header className="border-b border-gray-200 bg-white shadow-sm mb-6">
          <div className="flex items-center gap-3">
            <div className="avatar avatar-sm">
              <div
                class="avatar-item bg-gray-200/40 flex items-center justify-center"
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 9999,
                  color: 'var(--text-primary)',
                  fontWeight: '600',
                }}
              >
                {profile.displayName
                  ? profile.displayName.charAt(0).toUpperCase()
                  : '?'}
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold">{profile.displayName || 'Learner'}</h2>
              <p className="text-sm text-gray-500">{profile.email || ''}</p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <p className="text-sm text-gray-500 uppercase tracking-wider">Level</p>
            <p className="text-2xl font-bold mt-1">{stats.level}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <p className="text-sm text-gray-500 uppercase tracking-wider">XP</p>
            <p className="text-2xl font-bold mt-1">{stats.xp}</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <p className="text-sm text-gray-500 uppercase tracking-wider">Streak</p>
            <p className="text-2xl font-bold mt-1">{stats.streak} days</p>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <p className="text-sm text-gray-500 uppercase tracking-wider">Coins</p>
            <p className="text-2xl font-bold mt-1">{stats.coins}</p>
          </div>
        </div>
      </div>
    </section>
  );
};