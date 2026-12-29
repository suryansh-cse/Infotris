"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUserState } from "@/hooks/useUserState";
import BrandLogo from "@/components/BrandLogo";
import ThemeToggle from "@/components/ThemeToggle";

export default function AppHeader() {
  const { user, isLoading } = useUserState();
  const router = useRouter();

  // Suppress flash: delay showing auth buttons until state is settled
  const [navState, setNavState] = useState<"signed-in" | "signed-out" | "loading">(
    "loading",
  );

  useEffect(() => {
    // Wait for auth state to settle (isLoading -> false)
    // Use setTimeout to avoid synchronous setState-in-effect error
    const timer = setTimeout(() => {
      if (!isLoading && user !== null) {
        setNavState(user ? "signed-in" : "signed-out");
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [isLoading, user]);

  return (
    <header className="site-header">
      <Link aria-label="Infotris home" className="brand" href="/" prefetch={false}>
        <BrandLogo size={40} />
        <span>Infotris</span>
      </Link>
      <nav aria-label="Main navigation" className="site-nav">
        <ThemeToggle />

        {navState === "loading" ? (
          // During initial load, show generic CTA to avoid blank state
          <>
            <Link className="nav-link" href="/auth/signin/" prefetch={false}>
              Sign in
            </Link>
            <Link className="nav-cta" href="/auth/signup/" prefetch={false}>
              Get started
            </Link>
            <Link className="about-nav-link" href="/about/" prefetch={false}>
              About
            </Link>
          </>
        ) : navState === "signed-in" ? (
          // Signed in: show user actions
          <>
            <span className="workspace-sidebar-label">
              <Link
                className="nav-link"
                href="/dashboard"
                prefetch={false}
                style={{ textDecoration: "none" }}
              >
                {user?.displayName || user?.email || "Learner"}
              </Link>
            </span>
            <Link
              className="nav-link"
              href="/ai"
              prefetch={false}
            >
              Workspace
            </Link>
            <button
              className="nav-cta"
              onClick={() => router.push("/auth/signin/")}
              title="Sign out"
              style={{
                pointerEvents: "none",
                opacity: 0.5,
              }}
            >
              Sign out
            </button>
            <Link className="about-nav-link" href="/about/" prefetch={false}>
              About
            </Link>
          </>
        ) : (
          // Signed out: show Sign in / Get started
          <>
            <Link className="nav-link" href="/auth/signin/" prefetch={false}>
              Sign in
            </Link>
            <Link className="nav-cta" href="/auth/signup/" prefetch={false}>
              Get started
            </Link>
            <Link className="about-nav-link" href="/about/" prefetch={false}>
              About
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}