# Infotris 2.0 — Firebase Migration Guide

## Overview

This document outlines the migration path from the current vanilla JavaScript + Firebase SDK v11 implementation to a Next.js + TypeScript architecture. The migration preserves existing user data, authentication flows, and feature set while enabling server-side security, TypeScript type safety, and AI companion integration points.

## Current Firebase Usage Analysis

### Services in Use
- **Firebase Auth**: Email/password authentication with `createUserWithEmailAndPassword` and `signInWithEmailAndPassword`
- **Firestore**: Document database at `users/{uid}` storing profiles, stats, learning state, missions, achievements, activity
- **Firebase Storage**: Profile image and banner uploads (`profileImages/{uid}/{type}`)

### Data Flow Patterns
1. **Signup**: `createUserWithEmailAndPassword()` → `createUserProfile()` → `setDoc(userDocRef, profile, { merge: true })`
2. **Login**: `signInWithEmailAndPassword()` → `onAuthStateChanged()` → `loadState(user)` → `getDoc(userDocRef)`
3. **Profile Edit**: `uploadProfileImage()` → `getDownloadURL()` → `updateDoc(userDocRef, { profile: updatedProfile })`
4. **Practice/Quiz**: `getLearningState()` → read/write `learning.practice` / `learning.quizzes` with `setDoc`/`updateDoc` + `arrayUnion`

### Migration Imperatives
| Concern | Current | Target |
|---|---|---|
| Auth | Client-side only | Client + Server (Admin SDK verify) |
| Data Validation | Client-side only | Firestore Security Rules + Cloud Functions |
| Profile Updates | `updateDoc` with merge | Server actions + protected rules |
| Practice/Quiz Writes | Direct Firestore writes | Batched writes with validation |
| Image Uploads | Client validation + Storage | Server-validated uploads + signed URLs |
| Persistence | Browser-local only | Server-backed with export/import |

## Migration Strategy

### Phase 0 — Foundations (1-2 weeks)

#### 1. Set up Next.js with TypeScript
```bash
npx create-next-app@latest infotris-next --typescript --tailwind
# Or add TS to existing project
```

#### 2. Configure Firebase Admin SDK
```typescript
// lib/firebase-admin.ts
import admin from "firebase-admin";

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    }),
  });
}

export const adminAuth = admin.auth();
export const adminFirestore = admin.firestore();
```

#### 3. Define TypeScript Interfaces (see REPOSITORY_AUDIT.md)
```typescript
// types/user.ts
export interface UserProfile { ... }
export interface UserStats { ... }
export interface LearningState { ... }
export interface FullUserData { ... }
```

#### 4. Extract Branding Tokens
- Move `--bg-light`, `--bg-dark`, `--text-primary`, etc. to CSS variables or Tailwind config
- Ensure consistency across old and new code during transition

#### 5. Set up Security Rules Template
See FIREBASE_MIGRATION.md appendix for recommended ruleset.

### Phase 1 — Authentication & Onboarding (2-3 weeks)

#### 1. Auth Pages in Next.js
- `app/(auth)/signin/page.tsx` — signin form
- `app/(auth)/signup/page.tsx` — signup form with name field
- Both use `adminAuth` to verify/create users

#### 2. Migrate Auth Flow
```typescript
// Old: window.currentMode = "signup"
// New: Next.js route handlers or server actions

async function handleSignup(prev: any, formData: FormData) {
  const email = formData.get("authEmail") as string;
  const password = formData.get("authPassword") as string;
  const name = formData.get("authName") as string;
  
  const userCred = await adminAuth.createUser({ email, password });
  await adminFirestore.doc(`users/${userCred.user.uid}`).set({
    profile: { displayName: name, email, joinedAt: admin.firestore.FieldValue.serverTimestamp() },
    stats: { level: 1, xp: 0, streak: 0, coins: 0 },
    learning: { currentTrail: "python", currentLesson: "01-intro", progress: 0, practice: {}, quizzes: {} },
    missions: { weeklyGoals: { "python-lessons": false, "build-project": false, "github-page": false } },
    achievements: [],
    activity: []
  }, { merge: true });
  
  // Sign in the user
  const user = await adminAuth.getUser(userCred.user.uid);
  return { success: true, user };
}
```

#### 3. Onboarding: AI Companion Selection
- Add step after signup: select Nova (Mentor), Byte (Collaborator), or Axis (Analyst)
- Store selection in user doc: `profile.ai companion: "nova" | "byte" | "axis"`
- Initialize companion settings

#### 4. Update signup.html or Replace with Next.js Pages
- Keep signup.html as fallback during transition
- Or replace with Next.js auth pages immediately

### Phase 2 — Dashboard & Learning State (3-4 weeks)

#### 1. Migrate dashboard.js Logic
Create `app/dashboard/page.tsx` or `pages/dashboard.tsx`:

```typescript
// Key functions to migrate:
async function loadState(userId: string) {
  const snap = await adminFirestore.doc(`users/${userId}`).get();
  if (!snap.exists) {
    // Write defaults
    await adminFirestore.doc(`users/${userId}`).set(createDefaultState());
    return createDefaultState();
  }
  const data = snap.data() || {};
  // Patch missing fields
  const patches: any = {};
  if (!data.profile) patches.profile = createDefaultState().profile;
  // ... etc
  if (Object.keys(patches).length) {
    await adminFirestore.doc(`users/${userId}`).update(patches);
  }
  return transformFirestoreData(data);
}
```

#### 2. Replace render() with React Components
- Convert `renderPreview()` → `PreviewCard` component
- Convert `render()` → dashboard component with useState/useEffect
- Use SWR or React Query for Firestore data fetching

#### 3. Migrate Practice & Quiz State
```typescript
// practice state structure
interface PracticeState {
  checks: boolean[];      // checkbox states
  code: string;           // code editor value
}

// quiz state structure
interface QuizState {
  complete: boolean;
  answeredAt?: Date;
}
```

### Phase 3 — Profile & Storage (2-3 weeks)

#### 1. Migrate profile.js Logic
- `uploadProfileImage` → Server API route with signed URL
- `populateProfileUI` → React component receiving data from useSWR
- `handleProfileSave` → Server action with validation

#### 2. Server-Side Image Upload
```typescript
// app/profile/[uid]/upload/route.ts
import { uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase-admin";

export async function POST(request: Request) {
  const { uid } = params;
  const formData = await request.formData();
  const file = formData.get("avatarFile") as File;
  
  // Validate
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    return new Response("Invalid format", { status: 400 });
  }
  if (file.size > 3 * 1024 * 1024) {
    return new Response("Too large", { status: 400 });
  }
  
  // Upload with server control
  const path = `profileImages/${uid}/avatar`;
  const ref = ref(storage, path);
  await uploadBytes(ref, file);
  const url = await getDownloadURL(ref);
  
  // Update user profile
  await adminFirestore.doc(`users/${uid}`).update({ profile: { avatarUrl: url } });
  
  return new Response(JSON.stringify({ url }), { status: 200 });
}
```

### Phase 4 — Course System & Practices (4-6 weeks)

#### 1. Migrate practice.js
- Convert to React components with FormState
- Use `useOptimistic` or optimistic updates
- Firestore writes via `useMutation` or server actions

#### 2. Build Integrated Coding Workspace
- Consider Monaco Editor (VS Code) or CodeMirror
- Embedded REPL for Python execution
- AI companion integration points

#### 3. Trail Navigation
- Replace hardcoded PYTHON_TRAIL with dynamic data from Firestore
- Allow users to switch between Python/DSA/HTML trails
- Persist trail choice in user profile

### Phase 5 — AI Companions (4-6 weeks)

#### 1. Scaffold AI Companion Endpoints
```typescript
// api/ai/nova/route.ts — Mentor: code review, explanations
// api/ai/byte/route.ts — Collaborator: pair programming assistance  
// api/ai/axis/route.ts — Analyst: debugging, analytics
```

#### 2. Learning Log Integration
- Store AI interaction logs in Firestore: `users/{uid}/aiInteractions`
- Use for growth analytics and personalized recommendations

### Phase 6 — Polish & Data Migration (2 weeks)

#### 1. Export Old Data
```bash
# Use Firebase CLI or Admin SDK to export existing user docs
firebase firestore:export users_export.json --path users
```

#### 2. Transform & Import
```typescript
// Transform old schema to new
function transformOldUser(old: any): FullUserData {
  return {
    profile: {
      displayName: old.profile?.displayName,
      email: old.profile?.email,
      // ... map fields
    },
    stats: {
      level: old.stats?.level ?? 1,
      // ...
    },
    // ...
  };
}
```

#### 3. Batch Import to New Firestore
- Use Firestore's `writeBatch` for efficiency
- Run in parallel with old system during transition
- Cut over once data verified

#### 4. SEO, Performance, A11y
- next-sitemap generation
- Image optimization (next/image)
- Accessibility audit (keyboard nav, screen readers)
- Performance budgeting

## Firestore Security Rules (Recommended)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      // Authenticated users can read their own doc
      allow read: if request.auth != null && request.auth.uid == uid;
      
      // Only authenticated users can create (via onAuth or signup flow)
      allow create: if request.auth != null;
      
      // Users can update their own doc (but protect specific fields)
      allow update: if request.auth != null && request.auth.uid == uid
        && request.time < resource.time;
        
      // Profile: allow basic field updates
      allow update: if request.auth != null && request.auth.uid == uid
        && request.auth.token.email_verified == true;
        
        // These fields are writable by the client
        if request.auth.uid == uid {
          allow update: if keys(request.auth.token) in [
            'profile.displayName',
            'profile.bio',
            'profile.skills',
            'profile.socialLinks',
            'missions.weeklyGoals'
          ];
        }
      
      // Stats are protected - only admin can modify
      deny update: if request.auth.uid == uid && 
        request.auth.token.admin != true &&
        request.path in ['stats.level', 'stats.xp', 'stats.streak', 'stats.coins'];
      
      // Learning data - clients write via approved functions
      allow update: if request.auth != null && request.auth.uid == uid
        && request.path startsWith 'learning.'
        && request.auth.token.admin == true; // via Cloud Functions
        
      // Achievements - append-only via functions
      allow update: if request.auth != null && request.auth.uid == uid
        && request.path == 'achievements'
        && request.method == 'patch';
      
      // Activity - append-only
      allow create: if request.auth != null && request.auth.uid == uid
        && request.path == 'activity';
    }
    
    // Other collections...
  }
}
```

## Cloud Functions (Recommended)

### 1. Protected Practice/Quiz Writes
```typescript
// functions/index.ts
import { onRequest } from "firebase/functions";
import * as admin from "firebase-admin";

export const savePractice = onRequest(async (request, response) => {
  const { uid, key, state, completed } = request.body;
  
  // Verify ownership
  if (request.auth.uid !== uid) {
    response.status(403).send("Unauthorized");
    return;
  }
  
  const db = admin.firestore();
  const userDoc = db.doc(`users/${uid}`);
  
  // Atomic update
  await userDoc.update({
    'learning.practice.[key]': state,
    'learning.progress.completedItems': admin.firestore.arrayUnion(...completed)
  });
  
  response.send({ success: true });
});
```

### 2. AI Companion Endpoints
- Similar pattern for Nova/Byte/Axis API routes

### 3. Image Processing
- Resize/compress images on upload
- Generate multiple sizes for responsive rendering

## Dependencies Update

### Current (package.json would add)
```json
{
  "dependencies": {
    "firebase": "^11.10.0",
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "typescript": "^5.3.0",
    "@types/node": "^20.9.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0"
  },
  "devDependencies": {
    "eslint": "^8.53.0",
    "prettier": "^3.1.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.30",
    "typescript-eslint": "^6.19.0"
  }
}
```

### Firestore Admin
```json
"dependencies": {
  "firebase-admin": "^11.10.0"
}
```

### Optional: React Query or SWR
```json
"dependencies": {
  "swr": "^2.2.0",
  "@tanstack/react-query": "^5.25.0"
}
```

### Optional: Monaco Editor
```json
"dependencies": {
  "monaco-editor": "^0.45.0"
}
```

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Data loss during migration | Medium | High | Export old data, run parallel, verify before cutover |
| Type mismatches in Firestore | High | Medium | Strict TypeScript interfaces, codegen |
| Breaking changes to auth flow | Medium | High | Keep old auth running parallel, gradual cutover |
| Performance regression | Medium | Medium | Profile after each phase, optimize incrementally |
| AI companion API costs | Low | Medium | Set usage limits, monitor billing |
| SEO ranking change | Low | Medium | 301 redirects, preserve metadata, next-sitemap |

## Success Criteria

- [ ] All existing user data migrated without loss
- [ ] Auth flows work identically (signup, login, password reset, signout)
- [ ] Dashboard renders identically with Firestore data
- [ ] Practice/quiz state persistence works identically
- [ ] Profile editing and image uploads function correctly
- [ ] New TypeScript types compile without errors
- [ ] Security rules prevent unauthorized writes
- [ ] Next.js app compiles and deploys to Firebase Hosting
- [ ] AI companion scaffolding in place (API endpoints ready)
- [ ] SEO metadata on all pages
- [ ] Performance budget met (Core Web Vitals)