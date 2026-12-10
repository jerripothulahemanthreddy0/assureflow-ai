# Backend Audit — CareerPilot (`careerpilot-backend`)

Stack (from `pom.xml`): Java 17, Spring Boot 3.4.3, Spring Security + JWT (jjwt 0.12.6), Spring Data JPA,
H2 (default) + PostgreSQL (runtime), PDFBox 3.0.4, Lombok, Actuator, Validation.
Server port 8080, no context path. Package anomaly: analytics module physically under `module/application/analytics`
but declares package `com.careerpilot.module.analytics.*`.

## 1. API Inventory (12 controllers, 45 endpoints, base `/api/v1`)

### AuthController `/auth` (public)
| Method | Path | Purpose | Request | Response |
|---|---|---|---|---|
| POST | `/auth/register` | Register → JWT | `RegisterRequest` (@Valid) | `AuthResponse` 201 |
| POST | `/auth/login` | Login → JWT | `LoginRequest` (@Valid) | `AuthResponse` |

### UserController `/users/me` (auth)
GET `/users/me`; PUT `/users/me` (`UpdateProfileRequest`); GET `/users/me/skills`; POST `/users/me/skills` (`SkillDto`) 201; DELETE `/users/me/skills/{skillId}`.

### ResumeController `/resumes` (auth)
GET `/resumes`; GET `/{id}`; POST `/upload-pdf` (multipart) → `ParsedResumeDto`; POST `/match-job` (`ResumeMatchRequest`); POST `/resumes` 201; PUT `/{id}`; DELETE `/{id}`; PATCH `/{id}/default`.

### SkillGapController `/skills/analyze` (auth)
POST `/skills/analyze` (`AnalyzeJobRequest`) 201; GET `/history`; GET `/{id}`.

### RoadmapController `/roadmaps` (auth)
GET `/roadmaps`; POST `/generate?targetRole=`; PATCH `/{roadmapId}/nodes/{nodeId}?status=`.

### InterviewController `/interviews` (auth)
POST `/interviews` (`ScheduleInterviewRequest`) 201; GET `/interviews`; GET `/upcoming`; DELETE `/{id}`.

### MockInterviewController `/mock-interviews` (auth)
POST `/mock-interviews` (`StartInterviewRequest`) 201; POST `/{id}/answers` (`SubmitAnswerRequest`); GET `/mock-interviews`; GET `/{id}`.

### CareerController `/career`
GET `/career/recommendations` (auth); GET `/career/interview-prep?category=` (PUBLIC).

### NotificationController `/notifications` (auth)
GET `/notifications`; GET `/unread-count`; PATCH `/{id}/read`; PATCH `/read-all`.

### JobController `/jobs`
GET `/jobs?...` (PUBLIC); GET `/{id}` (PUBLIC); POST `/jobs` (`JobDto`) 201 (auth, **no admin gate**); GET `/saved` (auth); POST `/{id}/save`; DELETE `/{id}/save`.

### ApplicationController `/applications` (auth)
POST `/applications` 201; GET `/applications?status=&query=`; GET `/{id}`; PATCH `/{id}/status`; DELETE `/{id}`; GET `/{id}/history`.

### AnalyticsController `/analytics` (auth)
GET `/analytics/dashboard`.

## 2. Service Behavior — REAL vs SIMULATED

**Real persistence (repository.save/delete):**
- `AuthServiceImpl` — BCrypt + JWT (30-85).
- `UserServiceImpl` — profile/skills CRUD; `computeProfileCompletion` is a hardcoded additive heuristic (55-66).
- `ResumeServiceImpl` — CRUD + default invariant; `matchResumeToJob` uses rule-based engine + **canned narrative strings** (163-181).
- `ResumeParserServiceImpl` — real PDFBox extraction (53-59); **regex/dictionary** field + role detection (115-164).
- `SkillGapServiceImpl` — persists analyses; delegates to rule-based engine.
- `RoadmapServiceImpl` — persists; nodes from **hardcoded templates** `buildRoadmapTemplates` (100-135).
- `InterviewServiceImpl` — schedule (auto-advances app to INTERVIEW, notifies) + list/delete.
- `MockInterviewServiceImpl` — persists sessions/messages; **canned** strengths/weaknesses (113-114).
- `NotificationServiceImpl`, `JobServiceImpl`, `ApplicationServiceImpl` — real CRUD; `ApplicationServiceImpl` writes history + notifications.
- `AnalyticsServiceImpl` — real counts/aggregation; `calculateProfileReadiness` hardcoded heuristic (82-103).

**SIMULATED / static (NOT real AI):**
- `AiEngineServiceImpl` — `generateFirstQuestion`/`generateFollowUpQuestion` return **literal canned strings** (26-91); `evaluateCandidateAnswer` is **keyword-presence scoring** (93-163); `generateFinalReportSummary` fixed paragraphs (165-174). Config `app.ai.provider` default `"none"`; `isExternalProviderConfigured` never used to branch; **no HTTP client exists**.
- `SkillGapAnalyzerEngine` — static `SKILL_DICTIONARY` + regex word-boundary matching (12-159); `percentage = matched*100/required`.
- `CareerServiceImpl` — static `ROLE_PROFILES` (37-73) + `PREP_QUESTIONS` (75-129); naive `contains` matching; **no repository**.

## 3. Security

`SecurityFilterChainConfig`:
- Public: `/api/v1/auth/**` (60), `GET /api/v1/jobs/**` (62), `GET /api/v1/career/interview-prep` (63), `/actuator/**` (64), `/error` (65). `/api/v1/jobs/saved` explicit auth (61); `anyRequest().authenticated()` (66).
- Stateless, CSRF off, 401 entry point, JWT filter before `UsernamePasswordAuthenticationFilter`.
- CORS from `app.cors.allowed-origins` (default localhost:5173,3000), methods GET/POST/PUT/PATCH/DELETE/OPTIONS, allowCredentials true (73-89).
- `BCryptPasswordEncoder` (40-43). `@EnableMethodSecurity` on (31) but **zero `@PreAuthorize`/`hasRole`** anywhere.

**JWT:** secret from `${app.jwt.secret}` with **hardcoded default** in `application.yml:21`; expiry 24h (86400000ms); claims sub=userId, email, fullName.

**Vulnerabilities:**
1. Hardcoded default JWT secret → forgery if env unset. (CRITICAL)
2. `/actuator/**` public, no endpoint restriction. (HIGH)
3. No role enforcement; any auth user can `POST /jobs`; `ROLE_ADMIN` unused. (HIGH)
4. Catch-all 500 handler leaks `ex.getMessage()` (`GlobalExceptionHandler.java:84`). (MEDIUM)
5. Plaintext Postgres password default (`application-postgres.yml:5`). (HIGH, infra)

**User-data isolation: GOOD** — services scope by userId (`findByIdAndUserId` in Resume, SkillGap, Roadmap, Interview, MockInterview, Notification, Application, SavedJob). No IDOR found on owned resources. Jobs are intentionally public.

## 4. Entities & Relationships

All PKs UUID. Ownership modeled as `@ManyToOne User` (UserSkill, JobApplication) or plain `UUID userId`
(Resume, SkillAnalysis, CareerRoadmap, Interview, MockInterviewSession, Notification, SavedJob) — always
filtered by userId in repos. Key tables: `users`, `user_skills`, `jobs`, `applications`, `application_history`,
`saved_jobs` (unique `uk_saved_job_user_job`), `skill_analyses` (+3 element-collection tables), `career_roadmaps`,
`roadmap_nodes`, `interviews`, `mock_interview_sessions`, `mock_interview_messages`, `resumes`, `notifications`.
**Referential gaps:** most `user_id`/`application_id` are raw UUIDs without FK; `JobApplication.resume_version`
is a String (no FK to resumes).

## 5. DTOs & Validation

`@Valid` on request bodies; `spring-boot-starter-validation` present. Validation on `RegisterRequest`
(@NotBlank/@Email/@Size), `LoginRequest`, `UpdateProfileRequest`, `SkillDto`, `CreateResumeRequest`,
`ResumeMatchRequest`, `AnalyzeJobRequest`, `ScheduleInterviewRequest`, `StartInterviewRequest`,
`SubmitAnswerRequest`, `JobDto`, `CreateApplicationRequest`, `UpdateStatusRequest`.
Gaps: `UpdateProfileRequest` requires fullName (no partial PATCH); `SkillDto.yearsOfExperience` unvalidated;
roadmap `status`/`targetRole` free strings.

## 6. Exception Handling

`GlobalExceptionHandler` `@RestControllerAdvice`: 404 (ResourceNotFound), 409 (Duplicate), 403
(UnauthorizedAccess — class never thrown), 401 (BadCredentials), 403 (AccessDenied), 400 (validation field map),
400 (IllegalArgument), 413 (MaxUpload), 500 catch-all (**leaks message**). Standard `ApiResponse` envelope.

## 7. Tests

`CareerPilotApplicationTests` (context load), `AuthServiceTest` (3), `ResumeServiceTest` (3), `JobServiceTest` (3),
`SkillGapAnalyzerEngineTest` (3). **13 tests, all pass.**
**Not covered:** UserService, Roadmap, Interview, MockInterview, AiEngine, Career, Notification, Application,
Analytics, ResumeParser, security/JWT, controllers (no `@WebMvcTest`), no integration/E2E.