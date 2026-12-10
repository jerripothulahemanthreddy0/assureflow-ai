# Frontend Audit — CareerPilot (`careerpilot-frontend`)

Stack (verified from `package.json`): React `^19.3.1`, TypeScript `~7.0.2`, Vite `^8.3.6`,
`react-router-dom ^7.18.6`, `axios ^1.21.1`, `recharts ^3.11.0`, Tailwind v4 via `@tailwindcss/vite`,
`lucide-react`, `oxlint`.

## 1. Architecture

- Entry: `src/main.tsx` → `src/App.tsx`.
- Routing: `BrowserRouter` in `App.tsx:30` with `Routes`/`Route`.
- Layouts: `components/PublicLayout.tsx` (marketing), `components/Layout.tsx` (app shell) + `Sidebar.tsx`, `Navbar.tsx`.
- Guards: `components/ProtectedRoute.tsx` (spinner while loading → redirect `/login` if unauthenticated → `Outlet`).
- Context: `context/AuthContext.tsx`, `context/NotificationContext.tsx`.
- Services: `services/*.ts` (13 files) all via shared axios instance `services/api.ts`.
- Shared components: `Modal`, `Badge`, `EmptyState`, `LoadingSpinner`, `BrandLogo`.
- Types: `types/index.ts` (enums + interfaces + `ApiResponse<T>` envelope).
- CSS: `index.css` (Tailwind v4 import), `App.css`.

## 2. Navigation Bug — ROOT CAUSE (evidence)

`App.tsx:1,30` use `BrowserRouter`; routes are real paths `/`, `/features`, `/pipeline`, `/interview`,
`/roadmap`, `/login`, `/register`, `*` (`App.tsx:36-43`) and protected paths (`49-63`).

`BrowserRouter` matches **only `window.location.pathname`** and never reads `location.hash`.
For `http://localhost:5173/#pipeline`: `pathname === "/"`, `hash === "#pipeline"` → matches
`<Route path="/" element={<LandingPage/>}>` (`App.tsx:36`). Same for `#interview`, `#roadmap`.
There is **no `HashRouter` and no hash link anywhere** in `src` (grep: none). Therefore:

- The app is internally consistent; the bug is a **usage mismatch** — hash URLs are being used against a
  path router.
- Correct URLs: `/pipeline`, `/interview`, `/roadmap` (no `#`). Vite dev server does SPA fallback so these work.

All in-app navigation uses real paths: `Navbar.tsx` (`/dashboard`, `/profile`, `navigate('/login')`),
`Sidebar.tsx:22-53` (`/dashboard`,`/applications`,`/jobs`,`/skill-gap`,`/resumes`,`/recommendations`,
`/mock-interview`,`/interviews`,`/interview-prep`,`/profile`), `PublicLayout.tsx:7-12,171-174`
(`/features`,`/pipeline`,`/interview`,`/roadmap`), `LandingPage.tsx` (tiles/cards to real paths).

Note: public "Mock Interview" → `/interview` (hub) vs protected "AI Mock Interview" → `/mock-interview`
(session UI) — two different pages, intentional but potentially confusing.

Non-SPA full reloads: `JobPipelinePage.tsx:278` and `api.ts:29` use `window.location.href`.

## 3. Page-by-Page

| Page | Route | Data source | Notes / issues |
|---|---|---|---|
| LandingPage | `/` | static marketing | `Link` CTA to `/dashboard` or `/register` (38) |
| FeaturesPage | `/features` | hardcoded `CAPABILITIES` (17-98) | static config, links wired (141) |
| JobPipelinePage | `/pipeline` | `applicationService.getApplications/updateStatus` (45,110) | auth-gated; full reload (278) |
| MockInterviewHubPage | `/interview` | `careerService.getInterviewPrep`, `mockInterviewService.getMySessions` (55,58) | client-side rule-based scoring (77-102) |
| SkillRoadmapPage | `/roadmap`, `/learning-roadmap` | `roadmapService`, `profileService` (46,47,66,86) | `TARGET_ROLES` hardcoded (19-24) |
| NotFoundPage | `*` | static | wired links |
| LoginPage | `/login` | `authService.login` via `useAuth` (25) | demo creds hardcoded (36-37) |
| RegisterPage | `/register` | `authService.register` (35) | validation (17-31) |
| DashboardPage | `/dashboard` | `analyticsService.getDashboardMetrics`, `interviewService.getUpcomingInterviews` (53,54) | recharts Pie(210)/Bar(273); `STATUS_COLORS` config |
| ApplicationsPage | `/applications` | `applicationService.*` (71,105,133,149,159) | full CRUD; `STATUS_TABS` config |
| JobsPage | `/jobs` | `jobService.*` + `applicationService.createApplication` (57-63,104) | banner says "locally seeded sample listings" (194-198) |
| SkillGapPage | `/skill-gap`, `/career-analysis` | `skillGapService.*` (36,59) | reads `location.state` from JobsPage |
| ResumesPage | `/resumes`, `/resume` | `resumeService.*` incl. upload-pdf/match (67,123,187,197) | full CRUD + PDF |
| InterviewsPage | `/interviews` | `interviewService.*` + applications (55-57) | "Go to Applications" only closes modal (263-269) |
| RecommendationsPage | `/recommendations` | `careerService.getRecommendations` (25) | static backend data |
| InterviewPrepPage | `/interview-prep`, `/interview/practice` | `careerService.getInterviewPrep` (36) | default `expandedId='sd-1'` arbitrary (27) |
| MockInterviewPage | `/mock-interview` | `mockInterviewService.*` (56,80,98) | `totalQuestions:4` hardcoded (78) |
| ProfilePage | `/profile`, `/settings` | `profileService.*` + `refreshUser` (54,89) | `newYears` fixed at 3, no setter (43) — dead input |

**No placeholder pages. No `TODO/FIXME` comments.** Hardcoded arrays are config/marketing constants only.

## 4. Services (all use `res.data.data`)

`api.ts`: `baseURL:'/api/v1'` (3-8); request interceptor adds `Bearer` from `localStorage['careerpilot_token']`
(10-19); response interceptor on 401 clears storage + `window.location.href='/login'` (21-34).
Vite proxies `/api` → `http://localhost:8080` (`vite.config.ts:13-18`).

authService `/auth/login,/auth/register`; profileService `/users/me*`; resumeService `/resumes*`;
jobService `/jobs*`; applicationService `/applications*`; careerService `/career/*`;
skillGapService `/skills/analyze*`; roadmapService `/roadmaps*`; interviewService `/interviews*`;
mockInterviewService `/mock-interviews*`; notificationService `/notifications*`; analyticsService `/analytics/dashboard`.

## 5. Context

- `AuthContext`: token+user in `localStorage`; on mount refresh via `profileService.getMyProfile`; `login/register/logout/refreshUser`.
- `NotificationContext`: polls every 30s; mark read / read-all.

## 6. Quality

Responsive Tailwind (`sm/md/lg`) on every page/layout. Loading/empty/error states present.
Lint: 0 errors, warnings for hook dep/immutability patterns. Build warns bundle 945 kB (code-split advised).
Minor: `ProfilePage` dead `newYears`; `InterviewsPage` misleading button; full-page reloads in 2 spots.