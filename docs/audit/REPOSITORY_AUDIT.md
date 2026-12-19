# Infotris 2.0 — Repository Audit

## 1. Repository Structure

```
infotris/
├─ .github/              # GitHub configuration
├─ .hintrc              # CSSHint configuration
├─ assets/
│  ├─ logo.png          # Primary Infotris logo
│  ├─ logo-infotris.png # Alternative logo
│  └─ icons/            # Feature/tech stack SVG icons
│     ├─ python.svg
│     ├─ cpp.svg
│     ├─ java.svg
│     ├─ javascript.svg
│     ├─ github.svg
│     ├─ git.svg
│     ├─ sql.svg
│     ├─ rust.svg
│     └─ css.svg
├─ css/
│  ├─ system/           # Design system (imports from theme.css)
│  │  ├─ theme.css      # CSS variables, typography, spacing, layout
│  │  ├─ typography.css
│  │  ├─ spacing.css
│  │  ├─ layout.css
│  │  ├─ components.css
│  │  ├─ utilities.css
│  │  ├─ responsive.css
│  │  ├─ animations.css
│  │  ├─ philosophy.css
│  │  ├─ micro-interactions.css
│  │  ├─ about.css
│  │  ├─ home.css
│  │  ├─ courses.css
│  │  ├─ featured-courses.css
│  │  ├─ under-construction.css
│  │  └─ lesson.css
│  ├─ global.css        # Base resets, color tokens, universal styles
│  ├─ home.css          # Homepage-specific overrides
│  ├─ courses.css       # Courses page layout
│  └─ about.html        # About page styles
├─ js/                  # Client-side JavaScript modules
│  ├─ firebase.js       # Firebase SDK init (v11.10.0)
│  ├─ auth.js           # Signup/login, profile creation in Firestore
│  ├─ auth-guard.js     # (empty — no active guards)
│  ├─ database.js       # (empty)
│  ├─ dashboard.js      # Student dashboard: auth state, Firestore loads, UI rendering
│  ├─ profile.js        # Profile editing, avatar/banner Storage uploads
│  ├─ practice.js       # Lesson practice checks, quiz completion, Firestore writes
│  ├─ search.js         # Course search UI filtering INFOTRIS_INDEX
│  ├─ trisgraph.js      # Interactive node graph visualizer
│  ├─ hero-journey.js   # Learn → Solve → Build → Ship journey visualizer
│  ├─ philosophy.js     # Philosophy page interactivity
│  └─ navbar.js         # Navigation bar with user menu
├─ courses/
│  ├─ python/           # 28 lessons + projects + roadmap (28 HTML files)
│  ├─ dsa/              # 24 DSA modules (24 HTML files)
│  ├─ html/             # HTML course (13 HTML files)
│  ├─ problem-solving/  # 6 problem-solving lessons (6 HTML files)
│  ├─ coming/           # Coming soon page
│  └─ python-developer/ # Career path index
├─ content/
│  ├─ careers/          # Career reference data
│  └─ README.md
├─ about.html           # About page
├─ courses.html         # Skills/courses listing page
├─ index.html           # Homepage
├─ student-dashboard.html # Student dashboard (main Firestore-interacting page)
├─ signup.html          # Authentication entry point (signup/signin toggle)
├─ about.html
├─ careers.html
├─ trisgraph.html
├─ profile.html
├─ under-construction.html
├─ triger.html
├─ triger.html
├─ career.html
├─ roadmap.html
├─ careers-anime.js
├─ careers-anime.css
├─ robots.txt
├─ sitemap.xml
└─ html/                # Static HTML pages (courses.html, profile.html, etc.)
```

## 2. Authentication & Firebase Integrations

### Firebase Configuration (firebase.js)
- **SDK Version**: Firebase v11.10.0 (latest at time of audit)
- **Services Initialized**: Auth, Firestore, Storage
- **Config Values**:
  - apiKey: `AIzaSyDLTgPKhHvsrHV1lBnjvH9IqtJ61g-UVME`
  - authDomain: `infotris.firebaseapp.com`
  - projectId: `infotris`
  - storageBucket: `infotris.firebasestorage.app`
  - messagingSenderId: `639697612588`
  - appId: `1:639697612588:web:554d4203c1fbc55a984689`
  - measurementId: `G-GW1SZKVKL1`

### Auth Flow (auth.js)
- **Entry Point**: `signup.html` with toggle between "Create Account" and "Sign In"
- **Modes**: `window.currentMode` tracks "signup" or "signin"
- **Signup**: `createUserWithEmailAndPassword()` → `createUserProfile()` → writes to `users/{uid}` with merge: true
- **Signin**: `signInWithEmailAndPassword()`
- **Profile Structure** (created via `createUserProfile()`):
  - `profile`: displayName, email, joinedAt (serverTimestamp), avatar
  - `stats`: level: 1, xp: 0, streak: 0, coins: 0
  - `learning`: currentTrail: "python", currentLesson: "01-intro", progress: { completedItems: [] }, practice: {}, quizzes: {}
  - `missions`: weeklyGoals: { "python-lessons": false, "build-project": false, "github-page": false }
  - `achievements`: []
  - `activity`: []

### Dashboard Auth Flow (dashboard.js)
- `onAuthStateChanged(auth, callback)` — fires on auth state change
- `loadState(user)` — reads `doc(db, "users", user.uid)`, falls back to `docDefaults` if new, merges patches
- `render()` — renders UI based on loaded state; shows guest preview if no state
- Timeout: 8s auth timeout, falls back to guest view
- Sign out: `signOut(auth)`, shows auth prompt

### Profile Management (profile.js)
- `onAuthStateChanged` → redirects unauthenticated to `signup.html`
- `loadUserData(uid)` — reads `doc(db, "users", uid)`, initializes default doc if none exists
- `populateProfileUI(data)` — renders profile header, stats, trail, skills tags, social links
- `uploadProfileImage(file, type)` — validates format (JPG/PNG/WebP), size (< 3MB), uploads to `profileImages/{uid}/{type}`, returns download URL
- `handleProfileSave(modalElement)` — updates profile fields + avatar/banner URLs, uses `updateDoc` with merge to protect stats/learning/missions/achievements/activity

### Practice & Quiz State (practice.js)
- `getLearningState()` — reads `learning.practice` and `learning.quizzes` from user doc
- `queuePanelSave(key, state, completed)` — batches saves with 400ms debounce, uses `arrayUnion` for completedItems
- `queueQuizCompletion(key)` — marks quiz `{ [key]: { complete: true } }` and adds to `progress.completedItems`

### Note on Guard Files
- `auth-guard.js` and `database.js` are empty (0 lines). No active authentication guards or database access patterns beyond what's in `auth.js` and `dashboard.js`.

## 3. Firestore Data Structures & User Fields

### Document Path: `users/{uid}`

| Subcollection/Field | Type | Description |
|---|---|---|
| `profile.displayName` | string | User's display name; falls back to email prefix |
| `profile.email` | string | User's email address |
| `profile.joinedAt` | timestamp | Firestore server timestamp |
| `profile.avatarUrl` | string | Download URL from Storage or initials avatar |
| `profile.bannerUrl` | string | Background banner URL |
| `profile.bio` | string | User biography |
| `profile.college` | string | College/University |
| `profile.role` | string | Role/title (e.g., "Developer") |
| `profile.location` | string | Location |
| `profile.website` | string | Personal website URL |
| `profile.skills` | array[string] | User's skill tags |
| `profile.socialLinks.github` | string | GitHub profile URL |
| `profile.socialLinks.linkedin` | string | LinkedIn profile URL |
| `profile.socialLinks.instagram` | string | Instagram handle |
| `profile.socialLinks.twitter` | string | X/Twitter handle |
| `stats.level` | number | User level (starts at 1) |
| `stats.xp` | number | Experience points |
| `stats.streak` | number | Consecutive days logged in |
| `stats.coins` | number | In-platform currency |
| `learning.currentTrail` | string | Currently active trail ("python", "None") |
| `learning.currentLesson` | string | Currently active lesson ID ("01-intro", "None") |
| `learning.progress` | number | Overall progress percentage |
| `learning.completedItems` | array[string] | IDs of completed lessons/practices |
| `learning.practice` | object | Per-lesson practice check states: `{ "01-intro-01-intro": { checks: [bool, ...], code: "..." } }` |
| `learning.quizzes` | object | Per-lesson quiz completion: `{ "01-intro": { complete: true } }` |
| `missions.weeklyGoals` | object | `{ "python-lessons": false, "build-project": false, "github-page": false }` |
| `achievements` | array | List of achievement objects/strings |
| `activity` | array | Timeline of user activity events |

### Default Initialization (dashboard.js `createDefaultState`)
```js
{
  displayName: "Learner",
  email: "",
  avatar: "",
  completedItems: [],
  practice: {},
  quizzes: {},
  streak: 0,
  xp: 0,
  level: 1,
  coins: 0,
  weeklyGoals: { "python-lessons": false, "build-project": false, "github-page": false },
  achievements: [],
  activity: []
}
```

### Default Profile (profile.js `defaultData`)
```js
{
  profile: { displayName, email, joinedAt, avatarUrl, bannerUrl: "", bio: "", college: "", role: "", location: "", website: "", skills: [], socialLinks: {github: "", linkedin: "", instagram: "", twitter: ""} },
  stats: { level: 1, xp: 0, streak: 0, coins: 0 },
  learning: { currentTrail: "None", currentLesson: "None", progress: 0 },
  achievements: [],
  activity: []
}
```

## 4. Reusable Assets, Branding & Content

### Brand Color Tokens (global.css `:root`)
- `--bg-light: #f7f7f5` (soft off-white)
- `--bg-dark: #0d0d0d` (deep charcoal)
- `--text-primary: #111111` (main text)
- `--text-secondary: #666666` (supporting text)
- `--border-color: #d9d9d9` (dividers/outlines)

### Typography
- Primary font: `Inter`, `Segoe UI`, Roboto, Helvetica, Arial, sans-serif
- Mono font: `JetBrains Mono`
- Imported via Google Fonts: `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap`

### Logo & Icon Assets
- `assets/logo.png` — primary logo (used across all pages)
- `assets/logo-infotris.png` — alternative logo (signup.html)
- `assets/icons/*.svg` — 9 technology icons (python, cpp, java, javascript, github, git, sql, rust, css)
- Favicon: `<link rel="icon" type="image/png" href="assets/logo.png">`

### Brand Messaging
- **Mission**: "Infotris doesn't create knowledge—it organizes the world's knowledge into structured trails so anyone can learn, build, and grow."
- **Tagline**: "Learn • Build • Grow"
- **Hero headline**: "Stop collecting tutorials. Start building skills."
- **Philosophy**: "Knowledge is everywhere. Direction is not."
- **Value proposition**: "Structured trails for builders — not collectors"

### Course Branding (per trail)
- Python: "Py" icon, "Most travelled" badge
- DSA: Logic/patterns focus
- Web Foundations: HTML/CSS/JS building blocks
- Career paths: Role-specific icons (FE, Py, AI)

### Static Content Pages
- `index.html` — homepage with hero, journey, trails, build section, progress, badges, career, CTA
- `about.html` — detailed about page with ecosystem, philosophy, founder
- `signup.html` — auth entry point
- `student-dashboard.html` — personalized dashboard (Firestore-dependent)
- `courses.html` — course catalog with sidebar navigation
- `trisgraph.html` — interactive knowledge graph

## 5. Current Deployment Configuration

### Hosting Model
- **Pure static site** — no server-side rendering, no Node.js backend
- **All Firebase imports from CDN** (`https://www.gstatic.com/firebasejs/11.10.0/...`)
- **All other JS imports from CDN** (animejs from jsdelivr, system CSS from local)
- **Importmap** in `index.html`:
  ```html
  <script type="importmap">
    { "imports": { "animejs": "https://cdn.jsdelivr.net/npm/animejs@4.4.1/+esm" } }
  </script>
  ```

### Build System
- **None** — no bundler, no transpiler, no build step
- All files served as-is from the `Infotris/` directory
- HTML files reference CSS/JS directly

### Deployment Likely Target
- **Firebase Hosting** (based on `infotris.firebaseapp.com` domain and Firebase config)
- Could also be deployed to any static file host (Netlify, GitHub Pages, etc.)

### Page Navigation
- **MPA approach** — each page is a separate HTML file with full `<html>/<body>`
- Navigation via `window.location.href` or `<a href="...">`
- No client-side routing

## 6. Security & Infrastructure Considerations

### Confirmed Security Practices
- **Firestore merge writes**: `setDoc(..., { merge: true })` used extensively to avoid overwriting entire user docs
- **URL sanitization**: `sanitizeUrl()` in profile.js validates URLs are http/https
- **File validation**: Profile image uploads validate format (JPG/PNG/WebP) and size (< 3MB)
- **Error masking**: dashboard.js never exposes raw Firebase error messages to users; maps permission-denied/timed-out to generic messages
- **XSS mitigation**: `escapeHTML()`/`esc()` used in dashboard.js and profile.js for innerHTML content

### Potential Security Concerns
- **Client-side Firebase init**: API key is exposed in source code (expected for Firebase; not a secret)
- **No Firestore Security Rules visible**: No `.rules` file found in repository; data validation relies on client-side code only
- **No CSP headers**: No evidence of Content-Security-Policy configuration
- **XSS risks in innerHTML**: Multiple files use `innerHTML` with user-controlled data (displayName, bio, etc.) — `escapeHTML` helps but must be consistently applied
- **No rate limiting**: Authentication flows have no visible rate limiting
- **Storage security**: Firebase Storage references use `profileImages/{uid}/{type}` — rules not visible, but client-side validates format/size before upload

### Infrastructure Considerations
- **No server-side code**: All logic runs in browser; Firestore is the only "database"
- **No service workers** — no offline caching
- **No build pipeline** — direct CDN references mean instant deploys but no code splitting/optimization
- **Cookie-based auth**: Firebase Auth uses cookies; no custom token verification visible
- **Firestore document size**: User docs could grow large with accumulated practice/quiz/activity data
- **No CDN for static assets** beyond Firebase/gstatic — images/logo served from same origin

## 7. Dependencies & Technical Limitations

### Direct Dependencies (CDN-Imports)
| Package | Version | Usage |
|---|---|---|
| firebase | 11.10.0 | Auth, Firestore, Storage |
| animejs | 4.4.1 | Animation library (importmap) |
| Inter font | Google Fonts | Primary typography |
| JetBrains Mono | Google Fonts | Mono font for code |

### Implicit Dependencies (inferred)
- Firebase Project `infotris` must exist and be configured
- Firebase Auth email/password provider enabled
- Firebase Storage bucket `infotris.firebasestorage.app` configured
- Firestore database rules allow read/write for authenticated users

### Technical Limitations
1. **No TypeScript** — all `.js` files, no type safety
2. **No modern framework** — vanilla JS, no React/Vue/Angular
3. **No build system** — no bundling, minification, or optimization
4. **Single trail only** — Python trail fully defined; other trails (DSA, HTML) have minimal structure
5. **Hardcoded lesson data** — PYTHON_TRAIL in dashboard.js has 28 lessons hardcoded; no dynamic syllabus
6. **Only 3 weekly goals** — fixed to "python-lessons", "build-project", "github-page"
7. **No AI companions** — Nova, Byte, Axis not implemented
8. **No persistent workspace** — practice code runs in-page, no integrated IDE
9. **No progress analytics** beyond basic stats (XP, streak, coins)
10. **No multi-user differentiation** on shared devices (local state only)
11. **No responsive design breakpoints** beyond mobile media queries in CSS
12. **No authentication beyond email/password** — no Google/GitHub OAuth

### Browser Compatibility
- Modern browsers assumed (ES module imports, IntersectionObserver, CSS vars)
- `prefers-reduced-motion` media query handled in hero-journey.js and global.css

## 8. Migration Strategy to Next.js & TypeScript

### Phase 0 — Preparation (1-2 weeks)
- [ ] Set up Next.js project with TypeScript
- [ ] Configure Firebase Admin SDK for server-side operations
- [ ] Define new Firestore data structure (see Technical Risks)
- [ ] Create TypeScript interfaces for all user/profile/course types
- [ ] Extract branding tokens (colors, typography) to CSS variables or Tailwind config
- [ ] Set up ESLint/Prettier with TypeScript rules
- [ ] Plan Firestore Security Rules rewrite

### Phase 1 — Core Infrastructure (2-3 weeks)
- [ ] Create Next.js app directory structure (app-router or pages-router)
- [ ] Configure Firebase client init in `lib/firebase.ts`
- [ ] Create TypeSafe firestore utilities (`lib/firestore.ts`)
- [ ] Implement auth utilities (`app/(auth)/signin/page.tsx`, `app/(auth)/signup/page.tsx`)
- [ ] Migrate static HTML pages to Next.js pages or components
- [ ] Set up CSS with Tailwind CSS or continued CSS variables + global styles
- [ ] Migrate INFOTRIS_INDEX data to TypeScript constant or CMS

### Phase 2 — Authentication & Onboarding (2 weeks)
- [ ] Implement email/password auth with NextAuth.js or custom Firebase Auth wrapper
- [ ] Create onboarding flow (select AI companion: Nova/Mute/Byte/Axis)
- [ ] Migrate profile editing logic to server actions or API routes
- [ ] Implement avatar/banner upload with Server-Side File Validation
- [ ] Migrate `createUserProfile` logic to server-side API route
- [ ] Update `signup.html` flow to Next.js auth pages

### Phase 3 — Dashboard & Learning State (3-4 weeks)
- [ ] Migrate `dashboard.js` logic to Next.js server component or client component with SWR
- [ ] Implement `loadState` / `render` in TypeScript with proper typing
- [ ] Build dashboard UI components matching existing design
- [ ] Migrate practice/quiz state management to Firestore with proper types
- [ ] Implement weekly goals editing with atomic updates
- [ ] Add activity timeline logging

### Phase 4 — Course System & Practices (4-6 weeks)
- [ ] Migrate practice.js quiz/check logic to TypeScript
- [ ] Build integrated coding workspace (ACE/Monaco editor or embedded REPL)
- [ ] Implement AI companion hints/discussions (API integration point)
- [ ] Build progress analytics dashboard
- [ ] Migrate all course pages (python, dsa, html, problem-solving)
- [ ] Implement trail selection UI (currently only Python hardcoded)
- [ ] Add roadmap/visualizer components (TrisGraph migration)

### Phase 5 — AI Companions & Advanced Features (4-6 weeks)
- [ ] Implement Nova (Mentor) — code review, explanations
- [ ] Implement Byte (Collaborator) — pair programming assistance
- [ ] Implement Axis (Analyst) — debugging, analytics insights
- [ ] Build persistent learning log with AI-curated recommendations
- [ ] Developer growth analytics dashboard
- [ ] Implement progress-based AI companion unlocking

### Phase 6 — Polish & Export (2 weeks)
- [ ] SEO optimization (next-sitemap, metadata per page)
- [ ] Performance optimization (image optimization, code splitting)
- [ ] Accessibility audit (keyboard nav, screen readers)
- [ ] Cross-browser testing
- [ ] Deploy to Firebase Hosting with proper CI/CD
- [ ] Backup and export existing user data from old Firestore

### Data Migration Strategy
1. **Export existing user docs** from old Firebase project
2. **Transform data** to new schema (add optional fields, normalize structures)
3. **Batch write** to new Firestore instance with `merge: true`
4. **Run parallel** old + new during transition
5. **Cut over** DNS/auth once new data verified
6. **Archive old data** after confirmation

### Firestore Security Rules Recommendation
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read their own doc
    match /users/{uid} {
      allow read: if request.auth != null && request.auth.uid == uid;
      allow create: if request.auth != null;
      // Profile fields user may update
      allow update: if request.auth != null && request.auth.uid == uid
        && request.time < resource.time;
      // Stats are write-only via admin; clients can only increment via admin functions
      allow update: if false; // stats protected
      // Learning data - clients can write practice/quizzes via approved functions
      allow update: if request.auth != null && request.auth.uid == uid
        && request.auth.token.admin === true; // admin-only via cloud functions
    }
    // Other collections...
  }
}
```

### TypeScript Interfaces Proposed
```typescript
interface UserProfile {
  displayName: string;
  email: string;
  joinedAt: Date;
  avatarUrl?: string;
  bannerUrl?: string;
  bio?: string;
  college?: string;
  role?: string;
  location?: string;
  website?: string;
  skills: string[];
  socialLinks: {
    github?: string;
    linkedin?: string;
    instagram?: string;
    twitter?: string;
    website?: string;
  };
}

interface UserStats {
  level: number;
  xp: number;
  streak: number;
  coins: number;
}

interface LearningState {
  currentTrail: string;
  currentLesson: string;
  progress: number;
  completedItems: string[];
  practice: Record<string, { checks: boolean[]; code?: string }>;
  quizzes: Record<string, { complete: boolean }>;
}

interface UserMissions {
  weeklyGoals: Record<string, boolean>;
}

interface FullUserData {
  profile: UserProfile;
  stats: UserStats;
  learning: LearningState;
  missions: UserMissions;
  achievements: any[];
  activity: any[];
}
```

### Implementation Sequence Summary
1. **Weeks 1-2**: Next.js + TS setup, Firebase Admin, branding extraction, TypeScript configs
2. **Weeks 3-4**: Auth flow, onboarding (AI companion selection), profile creation, migrate signup.html
3. **Weeks 5-6**: Dashboard component, Firestore data models, loadState render, migrate dashboard.js
4. **Weeks 7-8**: Practice/quiz system, practice.js migration, quiz completion, weekly goals
5. **Weeks 9-10**: Course pages (python/dsa/html/PS), trail navigation, TrisGraph migration
6. **Weeks 11-12**: AI companion scaffolding (Nova/Byte/Axis API endpoints), learning log
7. **Weeks 13-14**: Analytics dashboard, growth metrics, progress visualization
8. **Weeks 15-16**: SEO, performance, A11y, testing, beta export, data migration from old project
9. **Ongoing**: Iterate on AI features, add more trails/courses, expand analytics