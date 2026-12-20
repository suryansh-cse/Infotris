"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useUserState } from "@/hooks/useUserState";
import { firebaseConfigured } from "@/lib/firebase-client";
import PageMotion from "@/components/PageMotion";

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
      <PageMotion variant="dashboard">
        <section aria-live="polite" className="dashboard-shell dashboard-loading">
          <span aria-hidden="true" className="loading-orbit" />
          <p>Loading your account...</p>
        </section>
      </PageMotion>
    );
  }

  if (!user) {
    return (
      <PageMotion variant="dashboard">
        <section className="auth-shell">
        <div className="auth-card" data-motion-reveal="focus">
          <p className="eyebrow">Your learning space</p>
          <h1 data-motion-reveal="rise">Sign in to continue</h1>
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
      </PageMotion>
    );
  }

  const displayName =
    profile?.displayName || user.displayName || user.email || "Learner";

  return (
    <PageMotion variant="dashboard">
    <div className="dashboard-shell">
      <header className="dashboard-heading" data-motion-reveal="rise">
        <div>
          <p className="eyebrow">Your Infotris account</p>
          <h1>Welcome, {displayName}</h1>
          <p>{user.email}</p>
        </div>
        <button
          className="button button-quiet"
          data-motion-reveal="rise"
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
        <h2 data-motion-reveal="rise" id="stats-title">Saved progress</h2>
        <div className="stats-grid">
          <div className="stat-card" data-motion-reveal="rise">
            <span>Level</span>
            <strong key={displayValue(stats?.level)}>{displayValue(stats?.level)}</strong>
          </div>
          <div className="stat-card" data-motion-reveal="rise">
            <span>Experience points</span>
            <strong key={displayValue(stats?.xp)}>{displayValue(stats?.xp)}</strong>
          </div>
          <div className="stat-card" data-motion-reveal="rise">
            <span>Learning streak</span>
            <strong key={stats?.streak ?? "unrecorded"}>
              {stats?.streak == null
                ? "Not recorded"
                : `${displayValue(stats.streak)} days`}
            </strong>
          </div>
          <div className="stat-card" data-motion-reveal="rise">
            <span>Coins</span>
            <strong key={displayValue(stats?.coins)}>{displayValue(stats?.coins)}</strong>
          </div>
        </div>
      </section>

      <section aria-labelledby="learning-title" className="dashboard-section">
        <h2 data-motion-reveal="rise" id="learning-title">Learning trail</h2>
        <div className="learning-grid">
          <div className="learning-card" data-motion-reveal="rise">
            <span>Current trail</span>
            <strong key={learning?.currentTrail ?? profile?.currentTrail ?? "unrecorded"}>
              {readableLabel(learning?.currentTrail ?? profile?.currentTrail ?? null)}
            </strong>
          </div>
          <div className="learning-card" data-motion-reveal="rise">
            <span>Current lesson</span>
            <strong key={learning?.currentLesson ?? profile?.currentLesson ?? "unrecorded"}>
              {readableLabel(learning?.currentLesson ?? profile?.currentLesson ?? null)}
            </strong>
          </div>
          <div className="learning-card" data-motion-reveal="rise">
            <span>Completed items</span>
            <strong key={learning?.completedItems ?? "unrecorded"}>
              {learning?.completedItems === null ||
              learning?.completedItems === undefined
                ? "Not recorded"
                : displayValue(learning.completedItems)}
            </strong>
          </div>
        </div>
        {!learning && !profile?.currentTrail && (
          <div className="empty-progress" data-motion-reveal="rise">
            <p>
              No learning progress is saved on this account yet. Your dashboard
              reads your existing account data and does not create or replace
              progress automatically.
            </p>
          </div>
        )}
      </section>
    </div>
    </PageMotion>
  );
}
