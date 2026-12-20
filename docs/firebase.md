# Firebase configuration

Infotris uses the existing Firebase project and its browser SDK for email and
password authentication and Firestore reads. Keep the existing Firebase
project ID and Auth settings so current user identities and `users/{uid}`
documents remain available.

## GitHub Pages configuration

Add these **repository variables** under **Settings → Secrets and variables →
Actions → Variables**. They are Firebase web-app configuration values and are
used by the static client bundle; they are not service-account credentials.

Required:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`

Optional:

- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`

The Pages workflow checks for the required variables and reports any that are
missing. The public website can still deploy, but account access remains
disabled until the variables are supplied and the site is rebuilt.

For local development, copy `apps/web/.env.example` to `.env.local` and fill
in the same values. Never add private service-account keys to this frontend.
The static application does not use a Firebase Admin SDK or server API routes.

## Firebase console checks

1. Enable the Email/Password sign-in provider in Firebase Authentication.
2. Add both `suryansh-cse.github.io` and `infotris.com` to the Firebase
   Authentication authorized domains. GitHub Pages currently redirects the
   `github.io` URL to `infotris.com`.
3. Keep Firestore security rules scoped to the signed-in user's own
   `users/{uid}` document.
4. Confirm the configured app uses the same Firebase project as the existing
   website before deploying.

The dashboard only reads the signed-in user's document. It does not write
defaults when a document is missing and does not change existing profile,
stats, or learning data. Firebase rules must permit the signed-in user to read
their own document for progress to appear.
