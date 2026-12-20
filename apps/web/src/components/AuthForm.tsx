"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth, firebaseConfigured } from "@/lib/firebase-client";
import PageMotion from "@/components/PageMotion";

type AuthMode = "signin" | "signup";

function getAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? error.code
      : undefined;

  switch (code) {
    case "auth/email-already-in-use":
      return "An account already uses this email. Try signing in instead.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "The email or password is incorrect.";
    case "auth/weak-password":
      return "Choose a password with at least 6 characters.";
    case "auth/operation-not-allowed":
      return "Email and password sign-in is not enabled for this Firebase project.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a little and try again.";
    default:
      return error instanceof Error
        ? error.message
        : "Authentication could not be completed. Please try again.";
  }
}

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!auth) {
      setError("Firebase is not configured for this deployment.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "signup") {
        const credential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        await updateProfile(credential.user, { displayName: name.trim() });
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }

      router.replace("/dashboard/");
    } catch (authError: unknown) {
      console.error("[Infotris auth] Authentication failed:", authError);
      setError(getAuthErrorMessage(authError));
      setIsSubmitting(false);
    }
  }

  const isSignup = mode === "signup";

  return (
    <PageMotion variant={isSignup ? "auth-signup" : "auth-signin"}>
      <section className="auth-shell">
      <div className="auth-card" data-motion-reveal="focus">
        <p className="eyebrow" data-motion-reveal="rise">Learn · Build · Grow</p>
        <h1 data-motion-reveal="rise">{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="auth-intro">
          {isSignup
            ? "Create an Infotris account to begin your learning journey."
            : "Sign in to continue with the Infotris account you already use."}
        </p>

        {!firebaseConfigured && (
          <p className="notice" role="status">
            Account access is not available until the Firebase web configuration
            is added to the GitHub repository variables and the site is rebuilt.
          </p>
        )}
        {error && (
          <p className="notice notice-error" role="alert">
            {error}
          </p>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && (
            <div className="form-field" data-motion-reveal="rise">
              <label htmlFor="display-name">Name</label>
              <input
                autoComplete="name"
                id="display-name"
                maxLength={80}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                required
                value={name}
              />
            </div>
          )}
          <div className="form-field" data-motion-reveal="rise">
            <label htmlFor="email">Email address</label>
            <input
              autoComplete="email"
              id="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
          </div>
          <div className="form-field" data-motion-reveal="rise">
            <label htmlFor="password">Password</label>
            <input
              autoComplete={isSignup ? "new-password" : "current-password"}
              id="password"
              minLength={6}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </div>
          <button
            className="button button-primary"
            data-motion-reveal="rise"
            disabled={!firebaseConfigured || isSubmitting}
            type="submit"
          >
            {isSubmitting && (
              <span aria-hidden="true" className="button-spinner" />
            )}
            {isSubmitting
              ? "Please wait..."
              : isSignup
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <p className="auth-switch" data-motion-reveal="rise">
          {isSignup ? "Already have an account?" : "New to Infotris?"}{" "}
          <Link
            className="text-link"
            href={isSignup ? "/auth/signin/" : "/auth/signup/"}
            prefetch={false}
          >
            {isSignup ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
      </section>
    </PageMotion>
  );
}
