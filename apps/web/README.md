# Infotris web application

This Next.js App Router application is configured for static export to GitHub
Pages under `/Infotris`.

## Run locally

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Populate the Firebase client values in `.env.local` to use sign-up, sign-in,
and dashboard data. The dashboard reads `users/{uid}` from Firestore and never
creates or overwrites saved progress.

## Verify and export

```powershell
npm run typecheck
npm run lint
npm run build
```

The build output is `out/`. See the repository's
[Firebase setup](../../docs/firebase.md) for deployment configuration.
