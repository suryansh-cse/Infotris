/**
 * Signup — Infotris 2.0
 * 
 * Public page for new account creation and existing user sign-in.
 * Features a toggle between "Create Account" and "Sign In" modes.
 * 
 * Auth flow:
 *   - Create Account: triggers backend signup API → redirects to signin
 *   - Sign In: triggers backend signin API → redirects to dashboard
 *   - All state managed via URL query param: ?mode=signup or ?mode=signin
 */

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface SignupState {
  mode: 'signup' | 'signin';
  email: string;
  password: string;
  displayName: string;
  loading: boolean;
  error: string | null;
}

export const SignupPage = () => {
  const router = useRouter();
  const [state, setState] = useState<SignupState>({
    mode: 'signup',
    email: '',
    password: '',
    displayName: '',
    loading: false,
    error: null,
  });

  // Parse initial mode from URL
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const initialMode = urlParams.get('mode') as 'signup' | 'signin' || 'signup';
    setState(prev => ({ ...prev, mode: initialMode }));
  }, []);

  const handleModeChange = (newMode: 'signup' | 'signin') => {
    setState(prev => ({ ...prev, mode: newMode }));
    const params = new URLSearchParams();
    params.set('mode', newMode);
    router.replace(`?${params.toString()}`);
  };

  // Compute the mode-switch URL once, to avoid template-literal parsing issues
  const modeSwitchUrl = (mode: 'signup' | 'signin') =>
    `?mode=${mode}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: state.mode === 'signup' ? 'signup' : 'signin',
          email: state.email,
          password: state.password,
          displayName:
            state.mode === 'signup' ? state.displayName : undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      // Success — redirect based on mode
      if (state.mode === 'signup') {
        // Signup creates account, switch to signin mode
        setState(prev => ({ ...prev, mode: 'signin' }));
      } else {
        // Signin redirects to dashboard
        router.replace('/dashboard');
      }
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: err.message || 'Authentication failed',
      }));
    }
  };

  return (
    <section className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8 px-4">
        <div>
          <h2 className="mt-6 text-xl font-bold tracking-tight">
            {state.mode === 'signup' ? 'Create Account' : 'Sign In to Infotris'}
          </h2>
          <p className="text-muted-foreground text-center">
            {state.mode === 'signup'
              ? 'When you create an account, you\'ll be able to track your progress, earn XP, and get AI-powered hints.'
              : 'Enter your email to continue your learning journey.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email address
            </label>
            <input
              type="email"
              value={state.email}
              onChange={(e) =>
                setState(prev => ({ ...prev, email: e.target.value }))
              }
              required
              className="w-full rounded border bg-white px-3 py-2 shadow-sm text-sm outline-none focus:ring-primary focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              value={state.password}
              onChange={(e) =>
                setState(prev => ({ ...prev, password: e.target.value }))
              }
              required
              className="w-full rounded border bg-white px-3 py-2 shadow-sm text-sm outline-none focus:ring-primary focus:border-primary"
            />
          </div>

          {state.mode === 'signup' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Display name
              </label>
              <input
                type="text"
                value={state.displayName}
                onChange={(e) =>
                  setState(prev => ({ ...prev, displayName: e.target.value }))
                }
                required
                className="w-full rounded border bg-white px-3 py-2 shadow-sm text-sm outline-none focus:ring-primary focus:border-primary"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={state.loading}
            className="w-full rounded border bg-primary px-4 py-2.5 text-sm font-medium text-white hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {state.loading ? 'Signing in...' : state.mode === 'signup' ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Don't have an account?{' '}
            <a
              href={modeSwitchUrl(state.mode === 'signup' ? 'signin' : 'signup')}
              className="font-medium text-primary hover:underline"
            >
              Switch to {state.mode === 'signup' ? 'Sign In' : 'Create Account'}
            </a>
          </p>
          {state.error && (
            <p className="mt-2 text-sm text-red-600">{state.error}</p>
          )}
        </div>
      </div>
    </section>
  );
};