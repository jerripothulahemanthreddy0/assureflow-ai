# AssureFlow AI — AI Governance, Risk & Compliance Platform (Phase 1)

AssureFlow AI is a Java + Spring Boot + MySQL + React (Vite) GRC automation platform designed for AI System Inventory, Risk Assessment, Audit Evidence, and Risk Register management.

> **Java Version Note:** Designed for Java 17+ / Java 21 LTS (`pom.xml` currently targets `<java.version>17</java.version>` to match the local OpenJDK 17 toolchain).

---

## Architecture Overview

### Backend (`assureflow-backend`)
- `com.assureflow.AssureFlowApplication` — Spring Boot entry point.
- `com.assureflow.config.WebConfig` — Configures `/api/**` CORS origins via `CORS_ALLOWED_ORIGINS`.
- `com.assureflow.controller.HealthController` — Exposes `GET /api/health`.
- `com.assureflow.service.HealthService` / `HealthServiceImpl` — Verifies live `DataSource` connectivity and queries repository counts (`ai_systems`, `risk_assessments`, `audit_evidence`, `risk_register`).
- `com.assureflow.entity.*` & `com.assureflow.repository.*` — JPA entities and Spring Data repositories for `AiSystem`, `RiskAssessment`, `AuditEvidence`, and `RiskRegisterItem`.
- `com.assureflow.dto.HealthResponseDto` — Structured JSON health & database metrics contract.

### Frontend (`assureflow-frontend`)
- `src/services/api.js` — Axios client targeting `/api` (proxied to `http://localhost:8080` in Vite dev).
- `src/components/Sidebar.jsx` — Enterprise navy sidebar navigation with responsive mobile drawer.
- `src/components/Header.jsx` — Live backend status badge + `Verify Health` refresh action.
- `src/components/KpiCard.jsx` — Reusable KPI metric cards backed by `/api/health` database counts.
- `src/components/SectionPanel.jsx` — Reusable GRC data table & empty-state panel.
- `src/App.jsx` — Main GRC dashboard connecting to `GET /api/health`.

---

## Exact Windows Setup & Execution Commands

### 1. Set MySQL Environment Variables (PowerShell)
Ensure your local MySQL 8.0 service (`MySQL80`) is running, then set credentials in the terminal session before starting the backend:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/assureflow_ai?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "YOUR_MYSQL_PASSWORD"
```

### 2. Run Backend Tests & Start Spring Boot (Port `8080`)
```powershell
cd E:\antigravity\assureflow-ai\assureflow-backend
.\mvnw.cmd clean test
.\mvnw.cmd spring-boot:run
```
Verify backend health directly:
```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/health"
```

### 3. Build & Start React + Vite Frontend (Port `5173`)
Open a second PowerShell terminal:
```powershell
cd E:\antigravity\assureflow-ai\assureflow-frontend
npm install
npm run build
npm run dev
```
Open `http://localhost:5173` in your browser.
## Development Workflow

1. Create a feature branch for each new feature.
2. Implement and test the changes.
3. Push the feature branch to GitHub.
4. Open a Pull Request for review.
5. Merge approved changes into the main branch.