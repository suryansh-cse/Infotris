# Infotris 2.0 — Proposed Implementation Sequence

## Overview

This sequence transforms the current Infotris repository (vanilla JS + Firebase SDK v11, static HTML, no build step) into a Next.js + TypeScript platform with server-side Firebase, TypeSafe data models, AI companion scaffolding, and all the product direction features: AI companions (Nova/Mentor, Byte/Collaborator, Axis/Analyst), integrated coding workspace, persistent learning log, and developer growth analytics.

The sequence is divided into 12 weeks (phases) with clear milestones, dependencies, and deliverables. Risks from the TECHNICAL_RISKS.md are actively mitigated at each step.

---

## Phase 0 — Foundations (Week 1)

### Objective
Set up the development environment, define type schemas, and prepare for safe data migration.

### Key Tasks
1. **Initialize Next.js project with TypeScript**
   ```bash
   npx create-next-app@latest infotris-next --typescript --tailwind --app
   # or add TS to existing project
   ```
2. **Configure Firebase Admin SDK**
   - Create `lib/firebase-admin.ts` with `initializeApp()` using service account env vars
   - Set up `.env.local` with `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
   - Validate config on startup (`admin.getAuth().getCurrentUser()`)
3. **Define TypeScript Interfaces (single source of truth)**
   - `types/user.ts`: `UserProfile`, `UserStats`, `LearningState`, `Missions`, `Achievements`, `ActivityEvent`, `FullUserData`
   - `types/firestore.ts`: Firestore document path constants, collection names
   - `types/course.ts`: Trail, Lesson, Chapter metadata interfaces
4. **Extract branding tokens to CSS variables or Tailwind config**
   - Move `--bg-light`, `--bg-dark`, `--text-primary`, etc. from global.css
   - Set up Tailwind `theme.extend` or continue with CSS vars + `global.css`
5. **Export existing Firestore data for migration backup**
   ```bash
   firebase firestore:export ./backup/users_export.json --path users
   # Or use Admin SDK script to dump all user docs
   ```
6. **Set up ESLint/Prettier with TypeScript rules**
   - `npx eslint --init`
   - `npx prettier --write`
   - Configure `@typescript-eslint/parser`
   - Add Next.js recommended config

### Deliverables
- `next.config.js` configured
- `tsconfig.json` set up
- `.env.example` with Firebase env vars
- `types/` directory with all interfaces
- `backup/users_export.json` (full user data backup)
- ESLint/Prettier configured

### Success Criteria
- `npm run dev` starts without errors
- TypeScript compiles with `no errors`
- Firebase Admin initializes with env vars
- Branding tokens applied consistently

---

## Phase 1 — Authentication & Onboarding (Week 2)

### Objective
Replace the signup.html auth flow with Next.js auth pages, preserving the signup/login toggle and user profile creation.

### Key Tasks
1. **Create auth route directory structure**
   - `app/(auth)/signin/page.tsx` — signin form
   - `app/(auth)/signup/page.tsx` — signup form with name field
   - Use `app` router (app-dir) for route handlers
2. **Migrate auth logic to server actions or API routes**
   ```typescript
   // app/(auth)/actions.ts
   'use server';
   
   import { adminAuth, adminFirestore } from '@/lib/firebase-admin';
   
   export async function signupAction(email: string, password: string, name: string) {
     const userCred = await adminAuth.createUser({ email, password });
     
     await adminFirestore.doc(`users/${userCred.user.uid}`).set({
       profile: { 
         displayName: name, 
         email, 
         joinedAt: new Date() 
       },
       stats: { level: 1, xp: 0, streak: 0, coins: 0 },
       learning: { 
         currentTrail: "python", 
         currentLesson: "01-intro", 
         progress: 0, 
         practice: {}, 
         quizzes: {} 
       },
       missions: { 
         weeklyGoals: { 
           "python-lessons": false, 
           "build-project": false, 
           "github-page": false 
         } 
       },
       achievements: [],
       activity: []
     }, { merge: true });
     
     return { success: true, userId: userCred.user.uid };
   }
   
   export async function signinAction(email: string, password: string) {
     // Firebase Auth handles auth; we just verify
     // Could use signInWithEmailAndPassword if keeping client-side auth
   }
   ```
3. **Preserve currentMode toggle behavior**
   - Map "signup" mode: show name field, "Create Account" button
   - Map "signin" mode: hide name field, "Sign In" button
   - Store selected mode in URL state or cookie
4. **Migrate or replace signup.html**
   - Option A: Keep signup.html as static page during transition (links to `/(auth)/signup`)
   - Option B: Fully replace with Next.js pages immediately
   - If keeping: ensure `window.currentMode` logic maps to Next.js form states
5. **Implement AI companion selection as post-signup step**
   - Add third step after account creation: select companion (Nova/Mentor, Byte/Collaborator, Axis/Analyst)
   - Store in user doc: `profile.aiCompanion: "nova" | "byte" | "axis"`
   - Initialize companion-specific settings/defaults

### Deliverables
- `app/(auth)/signin/page.tsx` working form
- `app/(auth)/signup/page.tsx` working form with name field
- Server action handlers for signup/login
- AI companion selection UI (modal or flow step)
- Updated navbar reflecting auth state
- Old signup.html still functional (or redirected)

### Success Criteria
- New user can sign up with email/password/name
- Existing user can sign in
- After signup, user is redirected to companion selection
- Navbar shows user avatar/name when logged in; "Sign In" when guest
- No TypeScript errors

---

## Phase 2 — Dashboard & Learning State (Week 3)

### Objective
Migrate the student-dashboard.html logic to Next.js, preserving all progress tracking, stats rendering, and guest fallback behavior.

### Key Tasks
1. **Create dashboard page**
   - `app/dashboard/page.tsx` (or `pages/dashboard.tsx` if using pages router)
   - Replace `dashboard.js` `onAuthStateChanged` + `loadState` + `render()` with React components + SWR or React Query
2. **Migrate `loadState` function to TypeScript**
   ```typescript
   // lib/useUserState.ts (custom hook)
   import useSWR from 'swr';
   import { adminFirestore } from '@/lib/firebase-admin';
   
   export function useUserState(userId: string) {
     const { data, error, isLoading } = useSWR(
       userId ? `/api/user/${userId}` : null,
       async () => {
         const snap = await adminFirestore.doc(`users/${userId}`).get();
         if (!snap.exists) {
           // Write defaults
           await adminFirestore.doc(`users/${userId}`).set(createDefaultState());
           return createDefaultState();
         }
         const data = snap.data() || {};
         // Patch missing fields (backward compat)
         return transformFirestoreData(data);
       },
       { revalidateOnFocus: false }
     );
     
     return { data, error, isLoading, isAuthenticated: !!userId };
   }
   ```
3. **Replace `render()` with React component tree**
   - `WelcomeCard` component (avatar, name, trail, badge)
   - `ContinueCard` component (next lesson, progress bar, CTA)
   - `NextActionCard` component (what's next, practice/quiz status)
   - `CourseProgressCard` component (chapter list, stats grid)
   - `MissionsWidget` component (weekly goals checkboxes)
   - `AchievementsWidget` component (achievement list)
   - `StatsGrid` component (XP, streak, coins, level)
   - `ActivityTimeline` component (recent activity events)
4. **Migrate practice/quiz state management**
   - Convert `practice.js` logic to React components
   - Use `useOptimistic` for instant UI feedback on checkbox toggles
   - Server actions for batch saves (debounced 400ms)
   - Quiz completion via server action with `arrayUnion`
5. **Implement guest preview matching current behavior**
   - If no user authenticated: render preview with "?" avatar, "Start exploring" copy
   - Same progress percentages (0%), same "Sign in to personalize" messaging
   - "Continue as guest" CTA to courses/python/
6. **Preserve auth timeout (8s) behavior**
   - Show loading state while Firestore data fetches
   - Timeout → guest fallback if no response
   - Error mapping: permission-denied → generic error message; timed-out → connection message

### Deliverables
- `app/dashboard/page.tsx` with full dashboard UI
- `lib/useUserState.ts` custom hook
- React components: WelcomeCard, ContinueCard, NextActionCard, CourseProgressCard, StatsGrid, MissionsWidget, AchievementsWidget, ActivityTimeline
- SWR/React Query integration for Firestore sync
- Guest preview mode
- Auth timeout handling

### Success Criteria
- Dashboard loads with authenticated user data
- All UI sections render correctly (welcome, continue, next action, progress, missions, achievements, activity)
- Guest mode shows when not authenticated
- Practice checks save to Firestore and persist
- Quiz completion updates state
- No React errors or TypeScript issues

---

## Phase 3 — Profile & Storage (Week 4)

### Objective
Migrate profile editing, avatar/banner uploads, and UI population from profile.js to Next.js with server-side validation.

### Key Tasks
1. **Create profile page/route**
   - `app/profile/page.tsx` — view profile
   - `app/profile/edit/page.tsx` — edit profile modal
   - Or use `app/profile/[uid]/page.tsx` for user-specific profiles
2. **Migrate `uploadProfileImage` to server API route**
   - `app/profile/[uid]/upload/route.ts` (POST)
   - Accept FormData with file
   - Validate format (JPG/PNG/WebP), size (< 3MB)
   - Upload to Firebase Storage via Server SDK
   - Return signed download URL
   - Update user doc with new avatarUrl/bannerUrl
3. **Migrate `handleProfileSave` logic**
   - Server action that receives form data
   - Validates all fields server-side
   - Updates profile: displayName, role, college, bio, skills, socialLinks, avatarUrl, bannerUrl
   - Uses `updateDoc` with merge to protect stats/learning/missions/achievements/activity
   - Returns success/error state
4. **Migrate `populateProfileUI` to React**
   - Component receiving `userData` prop
   - Renders: display name, stats, trail, skills tags, social links
   - Uses `escapeHTML()` equivalent (React auto-escaping + `dangerouslySetInnerHTML` only where absolutely necessary)
5. **Build edit profile modal as React component**
   - Controlled form with current values pre-filled
   - File inputs for avatar/banner (upload via new API)
   - Cancel/Save buttons
   - Save triggers `handleProfileSave` server action
6. **Sanitize all user-generated content**
   - Replace `innerHTML` with `textContent` where possible
   - If `innerHTML` necessary, run through sanitization function
   - CSP headers in Next.js configuration

### Deliverables
- `app/profile/[uid]/page.tsx` — view profile
- `app/profile/edit/page.tsx` — edit modal
- `app/profile/[uid]/upload/route.ts` — image upload API
- Profile React components (display name, stats, skills tags, social links)
- Server-side validation for all profile updates
- Consistent sanitization (no XSS vulnerabilities)

### Success Criteria
- User can view their profile page with all data from Firestore
- User can edit profile (form pre-filled, validation)
- Avatar and banner uploads work with validation
- Social links validated (http/https only)
- No XSS vulnerabilities from user data

---

## Phase 4 — Course System & Trail Data (Weeks 5-6)

### Objective
Move from hardcoded Python trail to dynamic trail/course system, migrate practice.js logic, and build out all course pages.

### Key Tasks
1. **Externalize trail data to Firestore or JSON config**
   - Create Firestore collection `trails` with docs per trail:
     - `python`: { lessons: 28, projects: 4, description, icon: "Py" }
     - `dsa`: { lessons: ?, projects: ?, description, icon: "DSA" }
     - etc.
   - Or create `config/trails.json` imported at build time
2. **Build trail selection UI**
   - Component allowing user to switch between available trails
   - Persist selection in user profile (`profile.currentTrail`)
   - Load lesson data dynamically based on selected trail
3. **Migrate practice.js to TypeScript/React**
   - `app/courses/python/page.tsx` — Python trail page
   - Practice panel components with checkbox state from Firestore
   - Quiz panel components with quiz completion state
   - Output verification matching current behavior
4. **Migrate all course HTML pages to Next.js**
   - Priority: python → dsa → html → problem-solving
   - Convert each `.html` to `page.tsx` or `.tsx`
   - Preserve all existing content, links, layout
   - Use Tailwind classes matching existing CSS design
5. **Build integrated coding workspace**
   - Consider Monaco Editor (npm i monaco-editor) or CodeMirror
   - Embedded Python execution (WASM sandbox or cloud function)
   - "Run" button with output comparison to expected
   - "Hint" button triggering AI companion (Nova) suggestion
6. **Implement weekly goals editing**
   - UI matching current dashboard missions checkboxes
   - Server action to update `missions.weeklyGoals` in Firestore
   - Atomic update to prevent race conditions

### Deliverables
- Firestore `trails` collection or `config/trails.json`
- Trail selection UI component
- All course pages as Next.js pages (python, dsa, html, problem-solving)
- Practice and quiz React components with Firestore state
- Coding workspace prototype (Monaco or basic editor)
- Weekly goals management UI

### Success Criteria
- User can switch between trails and lesson data updates dynamically
- Practice checks save progress and update UI
- Quizzes mark complete and update learning state
- Coding workspace runs code and shows output
- All course pages visually match existing design
- Weekly goals update and persist

---

## Phase 5 — AI Companion Scaffolding (Weeks 7-8)

### Objective
Implement the three AI companions (Nova/Mentor, Byte/Collaborator, Axis/Analyst) as API endpoints and UI hooks, starting with foundation layer.

### Key Tasks
1. **Create AI companion API routes**
   - `api/ai/nova/route.ts` — Mentor: code explanations, hints, error reviews
   - `api/ai/byte/route.ts` — Collaborator: pair programming suggestions, discussion
   - `api/ai/axis/route.ts` — Analyst: debugging insights, progress analysis
   - Each endpoint accepts: `{ userId, type: "hint" | "review" | "explain", context: string, code?: string }`
   - Returns: structured response (not raw LLM output — format for UI)
2. **Build companion selector UI (from Phase 1)**
   - Persist user's choice in profile
   - Switch between companions via UI toggle
   - Each companion has distinct visual style/color coding
3. **Implement companion state management**
   - Conversation history per user stored in Firestore: `users/{uid}/aiConversations`
   - Each entry: { companion, type, context, response, timestamp }
   - Used for personalization and future analytics
4. **Integrate companions into practice/quiz flow**
   - "Hint" button on practice panels → calls Nova API with current code/context
   - "Review" button on quiz results → calls Axis API for insights
   - "Collaborate" on code projects → invokes Byte for suggestions
5. **Design prompt templates** (keep LLM output structured)
   - Example: `{ type: "hint", content: "Try using a variable to store that value", level: "beginner" }`
   - Never render raw LLM text; always parse structured response

### Deliverables
- `api/ai/nova/route.ts`, `api/ai/byte/route.ts`, `api/ai/axis/route.ts`
- Companion selector UI (persisted in user profile)
- Conversation history Firestore structure
- Companion integration into practice panels
- Prompt templates and response parsing

### Success Criteria
- User can select an AI companion after signup
- Companion API endpoints respond with structured data
- Hint/review/collaborate buttons appear in appropriate places
- Conversation history stored and retrievable
- No LLM prompt injection vulnerabilities

---

## Phase 6 — Developer Growth Analytics (Weeks 9-10)

### Objective
Build the analytics and growth tracking features promised in the product direction.

### Key Tasks
1. **Design analytics data model**
   - Aggregated collection: `metrics/daily` or per-user `users/{uid}/growth`
   - Track: lesson completion rate, quiz success rate, streak consistency, AI companion usage, project completion
2. **Build progress log structure**
   - `users/{uid}/learningLog` — structured events:
     - `{ type: "lesson_complete", lessonId, timestamp, trail, pctCompleted }`
     - `{ type: "quiz_passed", lessonId, score, timestamp }`
     - `{ type: "project_finished", projectName, timestamp, repoUrl }`
     - `{ type: "ai_interaction", companion, timestamp, duration }`
3. **Build analytics dashboard component**
   - Completion trends (graph over time)
   - Skill growth indicators
   - Streak analysis
   - AI companion usage stats
   - Project portfolio showcase
4. **Implement export functionality**
   - User can export their learning log as CSV or JSON
   - Data includes all progress, achievements, activity, AI interactions
   - For personal portfolio or backup
5. **Integrate with existing dashboard**
   - Add analytics tab to student dashboard
   - Link from profile or main navigation
   - Consistent design with existing UI

### Deliverables
- Analytics data model (Firestore structure)
- Learning log tracking (events at milestones)
- Analytics dashboard component
- Export functionality (CSV/JSON)
- Dashboard integration

### Success Criteria
- Users can see their progress trends over time
- Learning log captures key milestones
- Analytics dashboard is informative and visually consistent
- Export works and produces valid data
- No performance degradation from analytics writes

---

## Phase 7 — Polish, SEO & Performance (Week 11)

### Objective
Optimize the Next.js app for production: SEO, performance, accessibility, and polish.

### Key Tasks
1. **SEO optimization**
   - `next/head` on every page with title, description, Open Graph tags
   - Dynamic metadata per course/trail page
   - Generate sitemap with `next-sitemap` package
   - robots.txt configuration
2. **Performance optimization**
   - Image optimization: `next/image` replacing `<img>` tags
   - Font optimization: preload Inter, subsetting if needed
   - Bundle analysis: `next-bundle-analyzer` to identify bottlenecks
   - Code splitting: ensure large components (Monaco editor) are dynamic imports
   - Lighthouse CI for regression detection
3. **Accessibility (a11y) audit**
   - Keyboard navigation through all interactive elements
   - Screen reader friendly labels (aria-label, aria-describedby)
   - Color contrast check against design tokens
   - `prefers-reduced-motion` respect across all components
   - Focus management for modals (edit profile, etc.)
4. **Cross-browser testing**
   - Chrome, Firefox, Safari, Edge
   - Mobile viewport testing (375px, 768px, 1440px)
   - Test on actual devices if possible
5. **CSS cleanup**
   - Audit global.css — remove any rules not used after migration
   - Consolidate all page-specific CSS into Tailwind or per-page styled-jsx
   - Ensure design token consistency (colors, radii, spacing)

### Deliverables
- SEO metadata on all pages (title, description, OG tags)
- next-sitemap generated
- next/image used for all images
- Lighthouse scores reported (CI passing)
- a11y audit report with fixes applied
- Browser compatibility verified

### Success Criteria
- PageSpeed Insights scores good (>=90 for key pages)
- SEO metadata present and accurate
- Accessibility issues resolved (or documented with remediation plan)
- Works across modern browsers

---

## Phase 8 — Data Migration & Beta Launch (Week 12)

### Objective
Migrate existing users from the old Firebase project to the new Next.js platform, launch beta, and open for feedback.

### Key Tasks
1. **Transform old user data to new schema**
   - Script that reads `backup/users_export.json`
   - Maps old fields to new TypeScript interfaces
   - Fills missing fields (new fields like `aiCompanion`, updated structures)
   - Writes to new Firestore instance via Admin SDK batch writes
2. **Run parallel old + new system during beta**
   - Both Firebase projects active
   - Auth: new Next.js app handles new users; old Firebase handles legacy
   - Data: new writes go to new Firestore; old data read-only for reference
   - Sync: nightly job to copy any new old-data to new
3. **Beta launch**
   - Open to subset of users (volunteers, beta group)
   - Feature flags for new vs. legacy experience
   - Feedback collection mechanism (form or email)
4. **Data verification**
   - Compare key fields (onboarded users, streak status, lesson progress) between old and new
   - Resolve any discrepancies
   - Confirm no data loss
5. **Cut over**
   - Once verified: redirect old auth to new system
   - Decommission old Firebase project or keep in read-only mode
   - Announce launch to existing user base

### Deliverables
- Data migration script (verified and tested)
- Parallel run coordination plan
- Beta launch with feature flags
- Data verification report
- Cutover plan and execution

### Success Criteria
- All existing users migrated without data loss
- New users can sign in and see their correct progress
- Beta users can access all new features (dashboard, practice, AI companions)
- Old data verified against new; discrepancies resolved
- Launch announcement prepared

---

## Phase 9 — Ongoing Iteration (Post-Launch)

### Objective
Continue product development based on user feedback and platform growth.

### Key Tasks
1. **Add more trails/courses** based on demand
2. **Expand AI companion capabilities** (more nuanced hints, code reviews, project guidance)
3. **New features**: progress sharing, study groups, certification paths
4. **Monitor analytics** and iterate on friction points
5. **Regular security audits** of Firestore rules and auth configurations
6. **Performance monitoring** and cost optimization

### Success Metrics
- User retention (weekly/ monthly active users)
- Course completion rates
- AI companion usage and satisfaction
- Growth in user-generated projects
- Positive feedback on learning experience

---

## Phase Gate Checkpoints

| Phase | Gate Criteria | Go/No-Go |
|---|---|---|
| 0 | TS compiles; Firebase Admin init works; backup created | Go if TS compiles cleanly |
| 1 | Auth flows work (signup/login); companion selection UI built | Go if auth works end-to-end |
| 2 | Dashboard renders with real user data; guest mode works; practice saves to Firestore | Go if dashboard is functional |
| 3 | Profile editing works; avatar/banner uploads work; sanitization verified | Go if profile is fully functional |
| 4 | Trail switching works; all course pages live; practice/quiz on all trails | Go if courses are accessible |
| 5 | AI companion APIs respond; companion selector works; no prompt injection | Go if AI scaffolding is in place |
| 6 | Analytics data model live; dashboard tab visible; export works | Go if analytics is functional |
| 7 | SEO metadata on all pages; Lighthouse scores good; a11y audit passed | Go if production-ready |
| 8 | All users migrated; data verified; beta launch successful | Go if launch criteria met |
| 9 | Post-launch metrics meet targets; feedback incorporated | Go if iterating |

---

## Resource Estimation

| Phase | Duration | Key Personnel | Primary Deliverables |
|---|---|---|---|
| 0 | 1 week | 1 developer | Next.js + TS setup, types, branding, backup |
| 1 | 1 week | 1-2 developers | Auth flow, onboarding, AI companion selection |
| 2 | 1 week | 2 developers | Dashboard React components, SWR, practice/quiz |
| 3 | 1 week | 1-2 developers | Profile editing, storage uploads, sanitization |
| 4 | 2 weeks | 2 developers | Trail data, course pages, coding workspace |
| 5 | 2 weeks | 2-3 developers | AI companion APIs, conversation management |
| 6 | 2 weeks | 2 developers | Analytics model, learning log, dashboard integration |
| 7 | 1 week | 1-2 developers | SEO, performance, a11y, browser testing |
| 8 | 1 week | 1-2 developers | Data migration, beta launch, cutover |
| 9 | Ongoing | Product team | Iteration based on feedback |

**Total Time to MVP**: ~8 weeks (Phases 0-7)
**Full Feature Parity**: ~12 weeks (Phases 0-8)

---

## Success Metrics Summary

### Technical
- [ ] TypeScript compiles with zero errors
- [ ] Firebase Security Rules pass audit
- [ ] No XSS vulnerabilities detected
- [ ] Lighthouse Performance >= 90 on key pages
- [ ] Bundle size within budget (initial load < 200KB JS)
- [ ] Cross-browser compatible (Chrome, Firefox, Safari, Edge)
- [ ] Mobile-responsive across breakpoints (375px, 768px, 1440px)

### Product
- [ ] Auth flows work identically (signup, login, password reset, signout)
- [ ] Dashboard renders all sections with user data
- [ ] Practice/quiz state persists across sessions
- [ ] User can switch between trails
- [ ] AI companion selection works and is persisted
- [ ] Analytics/dashboard shows progress trends
- [ ] Data migration preserves all existing user data

### Business
- [ ] SEO metadata on all pages (discoverable via search)
- [ ] Performance budget met (load times, runtime)
- [ ] Accessibility compliant (WCAG AA minimum)
- [ ] Beta launch successful with existing user data migration
- [ ] Positive user feedback on new experience
- [ ] Platform ready for iterative feature addition

---

## Next Steps (Immediate)

1. **Approve this implementation sequence** (or provide feedback)
2. **Begin Phase 0** — set up Next.js + TypeScript, configure Firebase Admin, define types, export existing data
3. **Week 1 kickoff**: team alignment on type schemas and Security Rules first (critical path items)
4. **Set up repository structure**: `docs/audit/` with the three audit documents already created
5. **Schedule weekly checkpoints** to review progress against gate criteria

---