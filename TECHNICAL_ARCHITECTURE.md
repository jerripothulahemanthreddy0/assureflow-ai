# HEMREDJ — Technical Architecture

## 1. System Overview
HEMREDJ is a decoupled full-stack AI Career Intelligence Platform:
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS 4 + Recharts + Lucide React.
- **Backend**: Java 17 + Spring Boot 3.4.3 + Spring Security (Stateless JWT) + Spring Data JPA + Apache PDFBox 3.0.4.
- **Database**: H2 persistent file-based database (`./data/careerpilot.mv.db`) for local development; PostgreSQL profile (`application-postgres.yml`) for production.

## 2. Backend Layered Architecture
```
com.careerpilot
├── common/                 # ApiResponse<T>, GlobalExceptionHandler, custom exceptions
├── security/               # JwtTokenProvider, JwtAuthenticationFilter, SecurityFilterChainConfig, UserPrincipal
└── module/
    ├── auth/               # Registration, Login, JWT issuance
    ├── user/               # User profile, UserSkill management
    ├── application/        # Jobs, JobDataLoader, JobApplication, ApplicationHistory, Analytics
    ├── resume/             # Resume CRUD, PDFBox parsing, Resume-to-JD matching
    ├── skillgap/           # Deterministic SkillGapAnalyzerEngine & SkillAnalysis history
    ├── roadmap/            # CareerRoadmap & RoadmapNode progress tracking
    ├── career/             # Career recommendations & Interview prep question bank
    ├── interview/          # Scheduled interviews tracker
    ├── mockinterview/      # Turn-based AI Mock Interview sessions & message evaluations
    ├── ai/                 # AiEngineService (configurable provider + deterministic fallback)
    └── notification/       # User notifications & unread counter
```

## 3. Security & Data Isolation
- **Authentication**: Stateless JWT (`HMAC-SHA256`, 24h expiration) via `Authorization: Bearer <token>`.
- **Password Storage**: `BCryptPasswordEncoder`.
- **IDOR Prevention**: All user-owned entities (`JobApplication`, `Resume`, `Interview`, `SkillAnalysis`, `MockInterviewSession`, `CareerRoadmap`, `Notification`, `UserSkill`) are queried with `userId` derived from `@AuthenticationPrincipal UserPrincipal`.

## 4. Frontend Architecture
- **Routing**: React Router v7 with `<ProtectedRoute />` guarding `<Layout />` (Sidebar + Navbar + Outlet).
- **State**: `AuthContext` (JWT + user profile sync) and `NotificationContext` (unread polling & actions).
- **API Layer**: Centralized Axios instance (`src/services/api.ts`) with `/api/v1` base URL, Vite dev proxy to `localhost:8080`, bearer token injection, and 401 redirect handling.
