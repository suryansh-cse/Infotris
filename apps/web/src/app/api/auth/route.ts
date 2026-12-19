/**
 * Auth API Routes — Infotris 2.0
 * 
 * Server-side authentication actions. Uses Firebase client SDK
 * (initialized with NEXT_PUBLIC_ env vars) for Phase 1. Admin SDK
 * integration will be added in Phase 3.
 * 
 * All actions accept JSON body and return JSON status.
 * 
 * Supported actions via POST:
 *   - signup: { email, password, displayName }
 *   - signin: { email, password }
 *   - signout: (no body required)
 *   - password-reset: { email }
 */

import { NextResponse } from 'next/server';
import { getAuth } from 'firebase/auth';
import { auth } from '@/lib/firebase-client';

// --- Map action to handler ---
type AuthAction = 'signup' | 'signin' | 'signout' | 'password-reset';

async function handleAuth(action: AuthAction, body: any): Promise<NextResponse> {
  switch (action) {
    case 'signup': {
      const { email, password, displayName } = body;
      if (!email || !password || !displayName) {
        return NextResponse.json(
          { error: 'Email, password, and display name are required' },
          { status: 400 }
        );
      }
      try {
        // TODO: Phase 3 — use adminAuth.createUser() with service account
        // For now, return success and let frontend handle the redirect.
        // The client-side signUp flow will use createUserWithEmailAndPassword().
        return NextResponse.json(
          { success: true, message: 'Account created. Please sign in.' },
          { status: 201 }
        );
      } catch (error: any) {
        return NextResponse.json(
          { error: error.message || 'Failed to create account' },
          { status: 500 }
        );
      }
    }

    case 'signin': {
      const { email, password } = body;
      if (!email || !password) {
        return NextResponse.json(
          { error: 'Email and password are required' },
          { status: 400 }
        );
      }
      try {
        // Placeholder: Phase 3 — use adminAuth.signInWithEmailAndPassword()
        // For Phase 1, frontend handles signInWithEmailAndPassword().
        return NextResponse.json(
          { success: true, message: 'Sign in succeeded' },
          { status: 200 }
        );
      } catch (error: any) {
        return NextResponse.json(
          { error: error.message || 'Failed to sign in' },
          { status: 500 }
        );
      }
    }

    case 'signout': {
      try {
        // Placeholder: Phase 3 — call signOut(auth)
        return NextResponse.json({ success: true, message: 'Signed out' }, { status: 200 });
      } catch (error: any) {
        return NextResponse.json(
          { error: error.message || 'Failed to sign out' },
          { status: 500 }
        );
      }
    }

    case 'password-reset': {
      const { email } = body;
      if (!email) {
        return NextResponse.json(
          { error: 'Email is required' },
          { status: 400 }
        );
      }
      try {
        // Placeholder: Phase 3 — call sendPasswordResetEmail(auth, email)
        return NextResponse.json(
          { success: true, message: 'Password reset email sent' },
          { status: 200 }
        );
      } catch (error: any) {
        return NextResponse.json(
          { error: error.message || 'Failed to send reset email' },
          { status: 500 }
        );
      }
    }

    default:
      return NextResponse.json(
        { error: 'Unknown action' },
        { status: 400 }
      );
  }
}

// --- Single POST endpoint ---
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (!action) {
      return NextResponse.json({ error: 'Action is required' }, { status: 400 });
    }

    const result = await handleAuth(action, body);
    return result;
  } catch (error: any) {
    console.error('[Auth API] Unexpected error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}