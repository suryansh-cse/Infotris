"use client";

import { useCallback, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db, firebaseConfigured } from "@/lib/firebase-client";

type UserStats = {
  level: number | null;
  xp: number | null;
  streak: number | null;
  coins: number | null;
};

type UserProfile = {
  displayName: string | null;
  currentTrail: string | null;
  currentLesson: string | null;
};

type LearningState = {
  currentTrail: string | null;
  currentLesson: string | null;
  completedItems: number | null;
};

type UserState = {
  isLoading: boolean;
  user: User | null;
  error: string | null;
  profile: UserProfile | null;
  stats: UserStats | null;
  learning: LearningState | null;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function readUserData(value: unknown): Pick<UserState, "profile" | "stats" | "learning"> {
  const root = asRecord(value);
  if (!root) {
    return { profile: null, stats: null, learning: null };
  }

  const profileRecord = asRecord(root.profile);
  const statsRecord = asRecord(root.stats);
  const learningRecord = asRecord(root.learning);
  const progressRecord = asRecord(learningRecord?.progress);
  const completedItems = progressRecord?.completedItems;

  const profile: UserProfile | null = profileRecord
    ? {
        displayName: asString(profileRecord.displayName),
        currentTrail: asString(profileRecord.currentTrail),
        currentLesson: asString(profileRecord.currentLesson),
      }
    : null;

  const stats: UserStats | null = statsRecord
    ? {
        level: asNumber(statsRecord.level),
        xp: asNumber(statsRecord.xp),
        streak: asNumber(statsRecord.streak),
        coins: asNumber(statsRecord.coins),
      }
    : null;

  const learning: LearningState | null = learningRecord
    ? {
        currentTrail: asString(learningRecord.currentTrail),
        currentLesson: asString(learningRecord.currentLesson),
        completedItems: Array.isArray(completedItems)
          ? completedItems.length
          : null,
      }
    : null;

  return { profile, stats, learning };
}

const initialState: UserState = {
  isLoading: true,
  user: null,
  error: null,
  profile: null,
  stats: null,
  learning: null,
};

export function useUserState() {
  const [state, setState] = useState<UserState>(initialState);

  useEffect(() => {
    const firebaseAuth = auth;
    const firestore = db;

    if (!firebaseConfigured || !firebaseAuth || !firestore) {
      return;
    }

    let active = true;
    let latestRequest = 0;

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
      const requestId = ++latestRequest;

      if (!user) {
        if (active) {
          setState({
            isLoading: false,
            user: null,
            error: null,
            profile: null,
            stats: null,
            learning: null,
          });
        }
        return;
      }

      setState({
        isLoading: true,
        user,
        error: null,
        profile: null,
        stats: null,
        learning: null,
      });

      try {
        const userSnapshot = await getDoc(doc(firestore, "users", user.uid));
        if (!active || requestId !== latestRequest) {
          return;
        }

        const savedData = userSnapshot.exists()
          ? readUserData(userSnapshot.data())
          : { profile: null, stats: null, learning: null };

        setState({
          isLoading: false,
          user,
          error: null,
          ...savedData,
        });
      } catch (readError: unknown) {
        console.error("[Infotris dashboard] Could not read saved progress:", readError);
        if (active && requestId === latestRequest) {
          setState({
            isLoading: false,
            user,
            error:
              "Your account is signed in, but saved progress could not be read. Check your Firestore access rules.",
            profile: null,
            stats: null,
            learning: null,
          });
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signOut = useCallback(async () => {
    const firebaseAuth = auth;
    if (!firebaseAuth) {
      throw new Error("Firebase client configuration is missing.");
    }

    await firebaseSignOut(firebaseAuth);
  }, []);

  return {
    ...state,
    isLoading: firebaseConfigured && state.isLoading,
    error: firebaseConfigured
      ? state.error
      : "Firebase client configuration is missing.",
    signOut,
  };
}
