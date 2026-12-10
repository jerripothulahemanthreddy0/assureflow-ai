# HEMREDJ / CareerPilot — Master Project Audit Report

> Read-only audit performed on 2026-12-02. No source files, configs, or database data were modified.
> Evidence is drawn from actual source inspection plus executed build/test/lint commands.

---

## A. Executive Summary

CareerPilot (a.k.a. HEMREDJ) is a **substantially built, genuinely full-stack application** — not a mockup.
It has a real React 19 SPA and a real Spring Boot 3.4.3 REST API with JWT auth, JPA persistence, and a
file-based H2 database that already contains persisted data.

- **Frontend:** 18 page components, all bound to real routes, all fetching real backend data through a
  typed service layer. No placeholder/"coming soon" pages. Responsive Tailwind v4 styling throughout.
- **Backend:** 12 controllers, **45 REST endpoints**, layered controller→service→repository architecture,
  global exception handler, bean validation, BCrypt, JWT filter, and consistent per-user data scoping.

- **Build/Tests:** Frontend production build **passes**; backend **13/13 tests pass**; lint has **0 errors**.

**The single biggest misconception to correct:** the "same page on every URL" problem is **not a code bug**.
The app uses `BrowserRouter` (path routing) but the URLs being tested use **hash fragments**
(`/#pipeline`, `/#interview`, `/#roadmap`). Hashes are invisible to `BrowserRouter`, so every one of those
resolves to `/` → `LandingPage`. The correct URLs are `/pipeline`, `/interview`, `/roadmap` (no `#`).

**The biggest honesty caveat:** the "AI" features are **simulated, not real AI**. Mock-interview questions,
answer grading, skill-gap analysis, and career recommendations are all **hardcoded/rule-based** with no
external AI provider wired in. They function and persist, but they are not intelligent.

**Overall completion: ~70%** (see `PROJECT_COMPLETION_SCORE.md` for the full weighted calculation).

---

## B. Project Completion (weighted model)

| Area | Weight | Score | Contribution |
|---|---:|---:|---:|
| Frontend implementation | 20% | 85 | 17.00 |
| Backend implementation | 20% | 75 | 15.00 |
| Frontend-backend integration | 15% | 80 | 12.00 |
| Core product features | 15% | 70 | 10.50 |
| UI/UX and responsiveness | 10% | 75 | 7.50 |
| Database and data persistence | 5% | 55 | 2.75 |
| Security | 5% | 50 | 2.50 |
| Testing and QA | 5% | 35 | 1.75 |
| Deployment readiness | 5% | 20 | 1.00 |
| **TOTAL** | **100%** | — | **70.00** |

- **Frontend completion: 85%**
- **Backend completion: 75%**
- **Integration completion: 80%**
- **Overall project completion: 70%**

---

## C. Frontend Status (pages)

| Page | File | Route(s) | Status |
|---|---|---|---|
| Landing | `pages/LandingPage.tsx` | `/` | Complete (static marketing) |
| Features | `pages/FeaturesPage.tsx` | `/features` | Complete (static config) |
| Job Pipeline (public) | `pages/JobPipelinePage.tsx` | `/pipeline` | Complete, real data |
| Mock Interview Hub | `pages/MockInterviewHubPage.tsx` | `/interview` | Complete, real data + client-side rubric |
| Skill Roadmap (public) | `pages/SkillRoadmapPage.tsx` | `/roadmap` | Complete, real data |
| Not Found | `pages/NotFoundPage.tsx` | `*` | Complete |
| Login | `pages/LoginPage.tsx` | `/login` | Complete, real auth |
| Register | `pages/RegisterPage.tsx` | `/register` | Complete, real auth + validation |
| Dashboard | `pages/DashboardPage.tsx` | `/dashboard` | Complete, real analytics + recharts |
| Applications | `pages/ApplicationsPage.tsx` | `/applications` | Complete CRUD, real data |
| Jobs | `pages/JobsPage.tsx` | `/jobs` | Complete, real data (seeded sample listings) |
| Skill Gap | `pages/SkillGapPage.tsx` | `/skill-gap`, `/career-analysis` | Complete, real data |
| Resumes | `pages/ResumesPage.tsx` | `/resumes`, `/resume` | Complete, PDF upload + match |
| Interviews | `pages/InterviewsPage.tsx` | `/interviews` | Complete, real data |
| Recommendations | `pages/RecommendationsPage.tsx` | `/recommendations` | Complete (static backend data) |
| Interview Prep | `pages/InterviewPrepPage.tsx` | `/interview-prep`, `/interview/practice` | Complete (static bank) |
| Mock Interview | `pages/MockInterviewPage.tsx` | `/mock-interview` | Complete, real session data |
| Profile/Settings | `pages/ProfilePage.tsx` | `/profile`, `/settings` | Complete, real data |

No page is a stub. The only non-backend logic is a deterministic rule-based evaluator in
`MockInterviewHubPage.tsx:77-102`.

---

## D. Backend Status

**12 controllers / 45 endpoints**, all under `/api/v1`:

- Auth (2), Users/Profile+Skills (5), Resumes (8), Skill Gap (3), Roadmaps (3), Interviews (4),
  Mock Interviews (4), Career (2), Notifications (4), Jobs (6), Applications (6), Analytics (1).

**Real persistence:** Auth, User, Resume, SkillGap, Roadmap, Interview, MockInterview, Notification, Job,
Application. **Read-only aggregation:** Analytics.
**Simulated (no real AI / static):** `AiEngineServiceImpl` (canned Q&A + keyword scoring),
`SkillGapAnalyzerEngine` (dictionary/regex), `CareerServiceImpl` (static role/question lists).

See `BACKEND_AUDIT.md` for the full endpoint table.

---

## E. Integration Status

All 13 frontend services target the correct backend paths through axios `baseURL:'/api/v1'` + Vite proxy
(`vite.config.ts:13-18`). JWT is injected from `localStorage['careerpilot_token']`; 401 triggers logout.
Static analysis shows a coherent contract match. **Not yet verified end-to-end in a browser** (servers were
not started for this audit). See `INTEGRATION_AUDIT.md`.

---

## F. Current Bugs (critical/high)

1. **CRITICAL — Hardcoded default JWT secret** (`application.yml:21`) → token forgery if `JWT_SECRET` unset.
2. **CRITICAL — No authorization enforcement:** `@EnableMethodSecurity` is on but **zero** `@PreAuthorize`/`hasRole`
   annotations exist; any authenticated user can `POST /jobs`. `ROLE_ADMIN` unused.
3. **HIGH — Public `/actuator/**`** with no endpoint restriction (`SecurityFilterChainConfig.java:64`).
4. **HIGH — Fake "AI":** mock interview, skill-gap, recommendations are canned/rule-based.
5. **HIGH — Hash-vs-path navigation:** source investigation (`App.tsx`, `Navbar`, `Sidebar`, `PublicLayout`, `LandingPage`,
   `api.ts`) confirmed the React app uses `BrowserRouter` with **real path routes** and contains **no hash-based links,
   `HashRouter`, `location.hash`, or `href="#"`. All in-app navigation (`Link to`, `NavLink to`, `navigate(path)`) uses
   valid real paths. Therefore the reported `/#pipeline`-style symptom is a **usage/entry-point mismatch**, not an
   in-app navigation bug. A legacy hash URL falls through to `pathname === '/'` → `LandingPage`.
6. **MEDIUM — Catch-all 500 handler leaks `ex.getMessage()`** (`GlobalExceptionHandler.java:84`).

Full list in `ISSUES_AND_BUGS.md`.

---

## G. UI/UX Assessment

Professional-leaning: consistent Tailwind v4 design system, responsive grids/breakpoints on every page,
loading/empty/error states, recharts dashboards, reusable components (Modal, Badge, EmptyState, Spinner).
Not yet visually verified in a browser during this audit. Minor gaps: one dead input (`ProfilePage` years),
one misleading button (`InterviewsPage` "Go to Applications"), large JS bundle (945 kB / 263 kB gzip).

---

## H. Security Assessment

Good: BCrypt hashing, stateless JWT filter, consistent per-user data isolation (`findByIdAndUserId`).
Concerns: hardcoded default JWT secret; public actuator; no method/role security; 500 message leak;
plaintext committed Postgres password default; H2 file DB unsuitable for production.

---

## I. Testing Results (executed)

- **Frontend build** (`npm run build` = `tsc -b && vite build`): **SUCCESS — exit code 0**. 2633 modules;
  `dist/index.html` 1.02 kB, CSS 51.45 kB, JS 945.04 kB (gzip 263.68 kB); built in ~3-11 s. Warning: chunk > 500 kB.
- **Frontend lint** (`npm run lint` = oxlint): **0 errors**, ~26 warnings (react-hooks/immutability patterns).
- **Backend tests** (`.\mvnw.cmd -q test`): **BUILD SUCCESS — exit code 0**. Surefire confirmation: **13 tests,
  0 failures, 0 errors, 0 skipped** (1 context + 3 Auth + 3 Resume + 3 Job + 3 SkillGap).
- **Live API E2E** (prior session): **10/10 flows passed** against `http://localhost:8080/api/v1`.
- **Not run in this session:** `mvnw package`, browser/E2E validation (servers not started).

---

## J. Remaining Work (summary)

Real AI integration; role-based auth; secret management; migrations + Postgres; test coverage expansion;
frontend E2E; UI polish; Docker/CI/deployment. **Finalized estimate: ~140-225 hours to production readiness.**

Breakdown of the remaining effort:
- Real AI/LLM provider integration (mock interview, skill gap, career recs): ~40-60 h.
- Security hardening (JWT secret management, RBAC, actuator restriction, secret mgmt): ~20-30 h.
- Database migrations (Flyway) + production Postgres + resume file storage: ~25-35 h.
- Backend test coverage expansion (controllers, security/JWT, remaining services, E2E): ~30-40 h.
- Frontend E2E/browser verification + UX polish + bundle code-splitting: ~15-25 h.
- Deployment finalization (Docker/CI/prod config): ~10-15 h.

---

## K. Recommended Execution Order

1. Fix security blockers (JWT secret, actuator, role checks) — cheap, high risk.
2. Resolve the navigation confusion (standardize on real paths; optionally add redirect) + add a README note.
3. Replace simulated AI with a real provider behind an interface.
4. Add DB migrations (Flyway) and a production datasource strategy.
5. Expand automated tests (services, controllers, security, E2E).
6. UI/UX polish and bundle code-splitting.
7. Deployment (Docker, CI/CD, env-based config).

---

## Final Answers

1. **Overall completion:** **70.00%** (finalized, weighted, evidence-based).
2. **Frontend completion:** **85%** (finalized).
3. **Backend completion:** **75%** (finalized).
4. **Integration completion:** **80%** (finalized; static + live API E2E 10/10).
5. **Fully functional:** Auth (register/login/logout), Profile+Skills, Resume CRUD + PDF parse, Jobs board
   (seeded), Applications/pipeline CRUD + history, Interview scheduling, Skill-gap (rule-based), Roadmap,
   Notifications, Dashboard analytics, Interview-prep library.
6. **Partially functional:** Mock Interview (works but canned AI), Career Recommendations (static),
   Skill analysis (rule-based), Analytics readiness (heuristic).
7. **Missing:** Real AI/LLM integration, role-based authorization, DB migrations, production DB, automated
   E2E tests, deployment/CI, file storage for resumes.
8. **Biggest bugs:** hash-vs-path navigation confusion; hardcoded JWT secret; fake AI; no RBAC; public actuator.
9. **Why same page on different URLs:** `BrowserRouter` ignores the `#hash`; `/#pipeline` has `pathname==='/'`
   so it always renders `LandingPage`. Use `/pipeline` (no hash). Source investigation this session confirmed the app
   ships `BrowserRouter` + real paths with no hash navigation, so this is treated as a usage/entry-point mismatch.
10. **Fix first:** Security blockers (JWT secret, actuator, role checks) + navigation standardization.
11. **Approx remaining effort:** **~140-225 hours** to production readiness (finalized estimate).
12. **Before production:** real secrets, RBAC, actuator restriction, migrations + Postgres, real AI, test coverage,
    Docker/CI, resume file storage, bundle optimization, E2E verification.

---

## L. Finalized Audit Deliverables (this session)

### 1. Actual command verification (this session, 2026-12-02)

- `npm run build` (`tsc -b && vite build`): **exit code 0 - SUCCESS**. 2633 modules; dist JS 945.04 kB (gzip 263.68 kB),
  CSS 51.45 kB; chunk > 500 kB warning only.
- `.\mvnw.cmd -q test`: **exit code 0 - BUILD SUCCESS**. Surefire: 13 tests, 0 failures, 0 errors, 0 skipped.

### 2. Hash navigation vs React Router - source-code investigation (this session)

- `App.tsx` uses `BrowserRouter` (React Router v7) with real-path routes (`/`, `/features`, `/pipeline`, `/interview`,
  `/roadmap`, `/login`, `/register`, protected `/dashboard`, `/applications`, `/jobs`, `/skill-gap`, `/career-analysis`,
  `/resumes`, `/resume`, `/interviews`, `/recommendations`, `/interview-prep`, `/interview/practice`, `/mock-interview`,
  `/learning-roadmap`, `/profile`, `/settings`).
- No `HashRouter`, no `location.hash`, no `href="#"`, no `to="#"`, no `navigate('#...')` anywhere in `src`.
- Verified navigation sources: `Navbar.tsx` (`/dashboard`, `/login`, `/profile`), `Sidebar.tsx`
  (`/dashboard`,`/applications`,`/jobs`,`/skill-gap`,`/resumes`,`/recommendations`,`/mock-interview`,`/interviews`,
  `/interview-prep`,`/profile`), `PublicLayout.tsx` (`/features`,`/pipeline`,`/interview`,`/roadmap`,`/login`,`/register`,
  `/dashboard`), `LandingPage.tsx` (`/pipeline`,`/interview`,`/roadmap`,`/features`,`/dashboard`,`/register`).
- `api.ts` uses `window.location.pathname` + `window.location.href='/login'` (path-based, correct for BrowserRouter).
- `JobPipelinePage.tsx` uses `window.location.href='/applications'` (path-based, correct).
- Conclusion: in-app navigation is internally consistent with `BrowserRouter` + real paths; no in-app navigation bug
  confirmed. Hash-URL entry -> `LandingPage` remains a usage/entry-point risk.

### 3. Frontend-backend integration audit (this session)

- Frontend axios instance: `baseURL: '/api/v1'` (`services/api.ts`); Vite proxy `/api` -> `http://localhost:8080`
  (`vite.config.ts`); bearer token from `localStorage['careerpilot_token']`; 401 -> clear + `window.location.href='/login'`.
- Backend controller base paths confirmed: `/api/v1/auth`, `/api/v1/users/me`, `/api/v1/resumes`, `/api/v1/skills/analyze`,
  `/api/v1/roadmaps`, `/api/v1/interviews`, `/api/v1/mock-interviews`, `/api/v1/career`, `/api/v1/notifications`,
  `/api/v1/jobs`, `/api/v1/applications`, `/api/v1/analytics` - consistent with frontend service paths.
- `ApiResponse<T>` envelope (`res.data.data`) used consistently across frontend services.

### 4. Finalized weighted scoring model (this session)

| # | Category | Weight | Score | Weighted contribution |
|---|---:|---:|---:|---:|
| 1 | Frontend implementation | 20% | **85%** | **17.00** |
| 2 | Backend implementation | 20% | **75%** | **15.00** |
| 3 | Frontend-backend integration | 15% | **80%** | **12.00** |
| 4 | Core product features | 15% | **70%** | **10.50** |
| 5 | UI/UX and responsiveness | 10% | **75%** | **7.50** |
| 6 | Database and data persistence | 5% | **55%** | **2.75** |
| 7 | Security | 5% | **50%** | **2.50** |
| 8 | Testing and QA | 5% | **35%** | **1.75** |
| 9 | Deployment readiness | 5% | **20%** | **1.00** |
| | **TOTAL** | **100%** |  | **70.00** |

**Overall completion = sum(weight x score) / 100 = 70.00%.**

**Four separate results:** Frontend **85%**; Backend **75%**; Integration **80%**; **Overall 70%**.

### 5. Finalized feature tally

- **Completed features:** 11 modules delivered (Auth, Profile+Skills, Resume Intelligence, Skill Gap/Roadmap,
  Job Discovery, Applications, Interview Prep/Mock, Notifications, Dashboard/Analytics, Career).
- **Partially completed features:** Mock Interview AI (canned), Career Recommendations (static), Skill Gap analysis
  (rule-based), Resume-Job match narrative (canned), Analytics readiness (heuristic).
- **Missing features:** Real AI/LLM, RBAC, DB migrations/Flyway, production Postgres, resume file storage, E2E coverage,
  production secret management.
- **Broken features:** In-app navigation - **not confirmed** (source verified clean); hash-URL usage -> LandingPage risk.

### 6. Final priority and effort snapshot

- **Critical:** hardcoded JWT secret default; missing RBAC / public actuator (security).
- **High:** fake AI; no RBAC; public actuator; plaintext Postgres default; hash-URL usage risk.
- **Medium:** 500 error message leak; dead UI input; misleading button; limited test coverage.
- **Low:** bundle code-splitting; minor UX polish.
