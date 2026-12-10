# HEMREDJ — Implementation Plan

## Phase 1 & 2: Baseline Audit & Stabilization (Immediate)
1. **Fix Backend Bean Conflict**:
   - Inspect `com.careerpilot.module.application.analytics` vs `com.careerpilot.module.analytics`, fix package/directory mismatch, and run `.\mvnw.cmd clean test` so all tests pass.
2. **Fix Frontend TypeScript Errors**:
   - Add `SubmitAnswerRequest` to `src/types/index.ts`.
   - Route `/mock-interview` to `MockInterviewPage` in `src/App.tsx`.
   - Remove unused imports/variables in `DashboardPage.tsx`, `LandingPage.tsx`, `MockInterviewPage.tsx`, and `ResumesPage.tsx`.
   - Verify `npm run build` succeeds with 0 errors.

## Phase 3: Backend Completion & Hardening
1. **CORS & Config**: Externalize CORS allowed origins via `app.cors.allowed-origins` in `application.yml`.
2. **User Profile Enrichment**: Ensure `User` entity / DTOs support `education`, `experience`, `careerInterests`, `preferredRoles`, and `locationPreference` (non-destructive `ddl-auto: update` columns).
3. **Job Discovery Enhancements**: Add Saved/Bookmarked jobs support (`SavedJob` entity + endpoints) and pagination/sorting support on `/api/v1/jobs`.
4. **Interview Prep & Practice**: Add bookmarks/practice tracking or verify `InterviewPrepPage` search & topic coverage (Core Java, OOP, Spring Boot, React, SQL, DSA, etc.).
5. **Resume Intelligence**: Verify PDF upload (`MultipartFile`), file type/size validation, malformed/empty PDF handling, and completeness score.

## Phase 4: Frontend UI/UX & Module Completion
1. **Design System**: Ensure `index.css` defines clean design tokens, typography, and consistent SaaS surface/border/shadow styling across HEMREDJ.
2. **Landing Page**: Refine value proposition, how it works, feature sections, FAQ, and footer with zero dead links or fake testimonials.
3. **Resumes & PDF Upload**: Complete PDF upload preview, extracted skills/education/experience display, and job-resume match analysis UI.
4. **Mock Interview & Prep Library**: Wire `MockInterviewPage.tsx` cleanly, ensure `InterviewPrepPage.tsx` has search, topic filters, and interactive answer practice.
5. **Learning Roadmap**: Ensure users can generate, view, and toggle roadmap node status (`PENDING` -> `IN_PROGRESS` -> `COMPLETED`) with persisted progress.
6. **Job Discovery**: Add Saved Jobs toggle, experience/skills filtering, and clear sample-data indicator in dev.

## Phase 5: End-to-End Verification & Browser Visual Audit
1. Run `.\mvnw.cmd clean test` and `.\mvnw.cmd package`.
2. Run `npm run build` and `npm run lint`.
3. Start Spring Boot backend (`:8080`) and Vite frontend (`:5173`).
4. Test API endpoints (`curl` / PowerShell `Invoke-RestMethod`) for registration, login, profile, resume upload, skill gap, jobs, applications, mock interview, roadmap, and notifications.
5. Inspect rendered pages in browser at desktop (1440px) and mobile (390px) viewports.

## Phase 6: Deployment Readiness
1. Create backend `Dockerfile`, frontend `Dockerfile`, `vercel.json`, and root `docker-compose.yml` (PostgreSQL + Backend + Frontend).
2. Create `.github/workflows/ci.yml` for automated Maven tests and Vite build.
3. Update `PROJECT_STATUS.md`, `DEVELOPMENT_LOG.md`, and provide complete final report.
