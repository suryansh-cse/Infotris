"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useUserState } from "@/hooks/useUserState";
import { firebaseConfigured } from "@/lib/firebase-client";

function displayValue(value: number | null | undefined): string {
  return typeof value === "number" && Number.isFinite(value)
    ? new Intl.NumberFormat().format(value)
    : "Not recorded";
}

function readableLabel(value: string | null): string {
  if (!value) {
    return "Not recorded";
  }

  return value
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading, error, profile, stats, learning, signOut } =
    useUserState();
  const [signOutError, setSignOutError] = useState<string | null>(null);

  async function handleSignOut() {
    setSignOutError(null);
    try {
      await signOut();
      router.replace("/auth/signin/");
    } catch {
      setSignOutError("Sign out failed. Please try again.");
    }
  }

  if (isLoading) {
    return (
      <section aria-live="polite" className="dashboard-shell">
        <p>Loading your account...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="auth-shell">
        <div className="auth-card">
          <p className="eyebrow">Your learning space</p>
          <h1>Sign in to continue</h1>
          <p className="auth-intro">
            {firebaseConfigured
              ? "Your dashboard is available after you sign in."
              : "Firebase account access is not configured for this deployment yet."}
          </p>
          {error && <p className="notice" role="status">{error}</p>}
          <Link className="button button-primary" href="/auth/signin/" prefetch={false}>
            Go to sign in
          </Link>
        </div>
      </section>
    );
  }

  const displayName =
    profile?.displayName || user.displayName || user.email || "Learner";

  return (
    <div className="dashboard-shell">
      <header className="dashboard-heading">
        <div>
          <p className="eyebrow">Your Infotris account</p>
          <h1>Welcome, {displayName}</h1>
          <p>{user.email}</p>
        </div>
        <button
          className="button button-quiet"
          onClick={() => void handleSignOut()}
          type="button"
        >
          Sign out
        </button>
      </header>

      {error && (
        <p className="notice notice-error" role="alert">
          {error} Existing account progress has not been changed.
        </p>
      )}
      {signOutError && (
        <p className="notice notice-error" role="alert">
          {signOutError}
        </p>
      )}

      <section aria-labelledby="stats-title" className="dashboard-section">
        <h2 id="stats-title">Saved progress</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <span>Level</span>
            <strong>{displayValue(stats?.level)}</strong>
          </div>
          <div className="stat-card">
            <span>Experience points</span>
            <strong>{displayValue(stats?.xp)}</strong>
          </div>
          <div className="stat-card">
            <span>Learning streak</span>
            <strong>
              {stats?.streak == null
                ? "Not recorded"
                : `${displayValue(stats.streak)} days`}
            </strong>
          </div>
          <div className="stat-card">
            <span>Coins</span>
            <strong>{displayValue(stats?.coins)}</strong>
          </div>
        </div>
      </section>

      <section aria-labelledby="learning-title" className="dashboard-section">
        <h2 id="learning-title">Learning trail</h2>
        <div className="learning-grid">
          <div className="learning-card">
            <span>Current trail</span>
            <strong>{readableLabel(learning?.currentTrail ?? profile?.currentTrail ?? null)}</strong>
          </div>
          <div className="learning-card">
            <span>Current lesson</span>
            <strong>{readableLabel(learning?.currentLesson ?? profile?.currentLesson ?? null)}</strong>
          </div>
          <div className="learning-card">
            <span>Completed items</span>
            <strong>
              {learning?.completedItems === null ||
              learning?.completedItems === undefined
                ? "Not recorded"
                : displayValue(learning.completedItems)}
            </strong>
          </div>
        </div>
        {!learning && !profile?.currentTrail && (
          <div className="empty-progress">
            <p>
              No learning progress is saved on this account yet. Your dashboard
              reads your existing account data and does not create or replace
              progress automatically.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
