# Infotris 2.0 — Next.js + TypeScript Application

**Local development only. Do not commit real Firebase credentials.**

## Overview

This is the new Infotris 2.0 codebase, built with Next.js 14+, TypeScript, and Firebase.
It runs alongside the existing Infotris 1.0 static platform (preserved in `main` and `backup/audit-complete` branches).

## Development Setup

### 1. Prerequisites

- Node.js >= 18.x (LTS)
- npm or yarn
- Firebase project configured (see Firebase config section below)

### 2. Install Dependencies

```bash
cd apps/web
npm install
```

### 3. Environment Configuration

Copy the example environment file and fill in your Firebase values:

```bash
cp .env.example .env.local
```

Edit `.env.local` with values from your Firebase console:

```
# Firebase Client Config (NEXT_PUBLIC_ prefix — browser-safe)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

# Firebase Admin Config (never commit real values!)
# Set via secret management (Vercel, GitHub Actions, etc.)
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
```

**Important:**
- `NEXT_PUBLIC_` variables are safe to commit — they are browser-readable only
- Admin credentials (`FIREBASE_*`) must never be committed to the repository
- Use your CI/CD platform's secret management for admin credentials

### 4. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

**Note:** The dev server uses Turbopack (Next.js default for `--app` projects).
For the original Webpack dev server, use: `npm run dev -- --turbo`

### 5. Project Structure

```
apps/web/
├── src/
│   ├── app/           # Next.js App Router pages and layouts
│   │   ├── dashboard/ # Dashboard page (Phase 2+)
│   │   └── layout.tsx # Root layout with meta & fonts
│   ├── components/    # Reusable UI components (Phase 3+)
│   ├── features/      # Feature modules (auth, courses, ai, etc.)
│   ├── hooks/         # Custom React hooks (useUserState, etc.)
│   ├── lib/           # Firebase client & Admin modules
│   │   ├── firebase-client.ts  # Browser-safe Firebase init
│   │   └── firebase-admin.ts   # Server-side Admin SDK
│   ├── types/         # TypeScript type definitions
│   └── utils/         # Utility functions (withTimeout, etc.)
├── .env.local         # Local env vars (gitignored)
├ .env.example        # Template (committed — placeholder values)
├── next.config.ts    # Next.js configuration
├── tailwind.config.ts# Tailwind CSS configuration
├── tsconfig.json     # TypeScript configuration
└── package.json      # Dependencies and scripts
```

### 6. Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start development server (Turbopack) |
| `npm run build` | Build for production (`/.next/`) |
| `npm start` | Run built production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type check (if added to package.json) |

### 7. Firebase Integration Notes

**Client-side (`src/lib/firebase-client.ts`):**
- Initialized with `NEXT_PUBLIC_` env vars only
- Never exposes Admin SDK credentials
- Services: `auth`, `firestore`, `storage`
- Used in React components and client-side effects

**Server-side (`src/lib/firebase-admin.ts`):**
- Initialized with service account credentials from environment
- **Never import in client components** — bundle size and security
- Used in: API routes (`app/api/`), server components, Cloud Functions
- Services: `adminAuth`, `adminFirestore`, `adminStorage`
- Functions: `verifyAdminSession`, `fetchUserRecord`, `generateCustomToken`, `removeUser`

### 8. Deployment (Future — not yet enabled)

This app is designed for Vercel or Firebase Hosting deployment. Do not deploy
until Phase 7 (Polish, SEO & Performance) is complete and all data migration
verification is done.

**Vercel deployment:**
- Connect repository to Vercel
- Set environment variables in Vercel dashboard (under Project > Settings > Environment Variables)
- `NEXT_PUBLIC_` vars can be set directly
- Admin vars set as secrets (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`)

**Firebase Hosting:**
- Requires `firebase.json` configuration (not yet added — will be in Phase 7)
- Use `firebase deploy` after building

### 9. Preserving Existing Work

- The original Infotris 1.0 platform exists in the `main` branch
- Audit documents are in `docs/audit/` (four files)
- Modified HTML files are preserved in the working tree
- This `v2/rebuild` branch starts fresh — no existing code is modified
- User data migration will be handled in Phases 0–1 with `{ merge: true }` writes

### 10. Next Steps

See `docs/audit-IMPLEMENTATION_SEQUENCE.md` for the 12-phase implementation roadmap.
Phase 0 is complete. Next: Phase 1 — Auth flow migration and dashboard integration.

---

**Generated:** `create-next-app@16.5.3`
**Framework:** Next.js 14 + App Router + TypeScript + Tailwind CSS
**Firebase:** SDK v11.10.0 (client) + Admin SDK
**Styling:** Tailwind CSS + design system tokens (--bg-light, --bg-dark, etc.)