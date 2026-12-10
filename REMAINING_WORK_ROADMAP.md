# HEMREDJ (CareerPilot) — Remaining Work Roadmap

> Read-only audit summary. Finalized estimate.

## Remaining Development Tasks

1. Real AI/LLM provider integration (mock interview, skill gap, career recommendations): ~40-60 h.
2. Security hardening (JWT secret management, RBAC, actuator restriction, secret mgmt): ~20-30 h.
3. Database migrations (Flyway) + production Postgres + resume file storage: ~25-35 h.
4. Backend test coverage expansion (controllers, security/JWT, remaining services, E2E): ~30-40 h.
5. Frontend E2E/browser verification + UX polish + bundle code-splitting: ~15-25 h.
6. Deployment finalization (Docker/CI/prod config): ~10-15 h.

## Finalized Effort Estimate

- **Total remaining effort:** ~140-225 hours to production readiness.

## Non-Functional Gaps

- Large JS bundle (945 kB / 263 kB gzip) — code-splitting recommended.
- Browser/E2E runtime verification outstanding.

## Finalized Completion Position

- **Overall completion:** 70%.
- **Frontend:** 85%. **Backend:** 75%. **Integration:** 80%.
