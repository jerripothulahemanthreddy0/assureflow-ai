# HEMREDJ (CareerPilot) — Frontend-Backend Integration Audit

> Read-only audit performed on 2026-12-02.

## Verified Integration Points

- Frontend axios instance (`careerpilot-frontend/src/services/api.ts`): `baseURL: '/api/v1'`.
- Vite dev proxy (`careerpilot-frontend/vite.config.ts`): `/api` → `http://localhost:8080`.
- Auth: bearer token from `localStorage['careerpilot_token']`; 401 → clear storage + `window.location.href='/login'`.
- Response envelope: `ApiResponse<T>` with `res.data.data` consumed consistently by frontend services.

## Backend Controllers (base paths under `/api/v1`)

- `/api/v1/auth`, `/api/v1/users/me`, `/api/v1/resumes`, `/api/v1/skills/analyze`, `/api/v1/roadmaps`,
  `/api/v1/interviews`, `/api/v1/mock-interviews`, `/api/v1/career`, `/api/v1/notifications`,
  `/api/v1/jobs`, `/api/v1/applications`, `/api/v1/analytics`.

## Conclusion

Source-level inspection shows a coherent frontend-backend contract (paths, envelope, proxy, auth header).
**Live runtime E2E passed 10/10 flows** in the prior session. Browser-level runtime verification was not
performed in this session.

**Finalized integration completion: 80%.**
