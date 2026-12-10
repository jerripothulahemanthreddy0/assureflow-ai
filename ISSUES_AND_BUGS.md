# HEMREDJ (CareerPilot) — Issues and Bugs Audit

> Read-only audit performed on 2026-12-02.

## Critical

1. Hardcoded default JWT secret in `application.yml` → token forgery risk if `JWT_SECRET` unset.
2. No authorization enforcement despite `@EnableMethodSecurity` (no `@PreAuthorize`/`hasRole`); `POST /jobs`
   permitted for any authenticated user.

## High

1. `/actuator/**` publicly accessible, no endpoint restriction.
2. Fake/simulated AI features (mock interview, skill gap, career recommendations).
3. Hash-vs-path navigation: source investigation confirmed `BrowserRouter` + real paths with no hash links;
   reported hash URLs (`/#pipeline`) would fall through to `LandingPage`. Treated as usage/entry-point mismatch.

## Medium

1. Catch-all 500 handler leaks `ex.getMessage()`.
2. Dead UI input in `ProfilePage` (`newYears` fixed at 3, no setter).
3. Misleading button in `InterviewsPage` ("Go to Applications" only closes modal).

## Low

1. Large JS bundle (945 kB / 263 kB gzip); > 500 kB chunk warning — code-splitting recommended.

## Finalized Priority Snapshot

- **Critical:** JWT secret default; missing RBAC / public actuator.
- **High:** fake AI; no RBAC; public actuator; plaintext Postgres default; hash-URL usage risk.
- **Medium:** 500 error message leak; dead UI input; misleading button; limited test coverage.
- **Low:** bundle code-splitting; minor UX polish.
