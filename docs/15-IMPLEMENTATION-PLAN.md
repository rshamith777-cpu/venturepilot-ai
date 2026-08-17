# 15 — Implementation Plan

**Product:** VenturePilot AI
**Status:** Approved for implementation

Implements the phases from this project's master instruction, in priority order. Each phase produces a verified increment before the next begins.

## Phases

### PHASE 16 — Project Foundation (FIRST CODE)

Goal: Scaffolding that runs end-to-end locally; nothing more.

Deliverables:
- `backend/` FastAPI app (`app/main.py`, health endpoint, CORS, logging, request_id middleware).
- `backend/requirements.txt` + `requirements-dev.txt`.
- `backend/Dockerfile`, `backend/alembic/` env.
- `frontend/` Next.js 15 + Tailwind + Framer + Lucide + Recharts app (landing + health fetch).
- `frontend/Dockerfile`.
- `docker-compose.yml` (frontend, backend, db, redis).
- `backend/.env.example`, `frontend/.env.example`.

Verification: `docker compose up --build` -> backend `/health` = 200, frontend `/` loads.

### PHASE 17 — Database Foundation

Goal: Migrations + auth + tenant scaffolding wired up.

Deliverables:
- Alembic initial migration matching `06-DATABASE-DESIGN.md`.
- SQLAlchemy async models: User, Business, UserBusiness, refresh tokens.
- Auth: register, login (bcrypt + JWT), refresh (rotation), `get_current_user`/`get_current_business`.
- `audit_log` writer for logins, business creation.
- Tests: `test_auth.py`.

Verification: auth flows work; rows in `users`/`businesses`/`user_businesses` created.

### PHASE 18 — Backend API Foundation

Goal: Versioned API with OpenAPI; core CRUD for goals/leads/campaigns/customers.

Deliverables:
- `/api/v1/auth`, `/business`, `/goals`, `/leads`, `/leads/{id}/scores`, `/campaigns`, `/customers`.
- Pydantic schemas + OpenAPI generation.
- Error envelope (RFC 7807) + rate limiting (slowapi).
- Tests: `test_api_crud.py`.

Verification: OpenAPI valid; CRUD integration tests pass; tenant isolation enforced.

### PHASE 19 — AI CEO (core)

Goal: Goal interpretation + plan generation + task decomposition via Gemini, with schema validation + fallback.

Deliverables:
- `app/services/ceo.py`: `interpret_and_plan(goal_id)`.
- `PlanSchema`, `TaskSpec` Pydantic schemas.
- Persists `goal_plans` + `plan_tasks`; emits `plan_created`, `task_created`.
- Mock-Gemini tests + env-gated real-Gemini smoke test.
- Deterministic fallback plan on Gemini failure.

Verification: tests pass; real Gemini smoke logs a parsed plan; event sequence correct.

### PHASE 20 — Agent Framework + Core Agents

Goal: Extensible registry + Research, Prospecting, Marketing, Outreach, Analytics agents.

Deliverables:
- `app/agents/base.py`, `registry.py`, runner, DI for business/db/gemini.
- 5 agent implementations with tool allow-lists + permission scopes.
- Background task: `run_agent_task(task_id)`.
- Tests: `test_agents.py` (decomposition, scope violation, retry, approval path).

Verification: agent tests pass; real agent run produces `tool_calls` rows.

### PHASE 21 — Tool Execution + Approval Gate

Goal: Permission-checked tool layer; sensitive actions require approval.

Deliverables:
- `app/tools/base.py`, `registry.py`, implementations: search_internal, search_leads, create_lead, score_leads, create_campaign, queue_outreach (sensitive), record_event, get_metrics, summarize, classify_text, compose_campaign.
- Permission gate decorator enforcing scope + sensitive/approval.
- `/api/v1/tools`, `/approvals` endpoints.
- Tests: `test_tools.py`.

Verification: sensitive tool without approval -> 403 + approval created; approve -> executes.

### PHASE 22 — Execution Event System + Analytics

Goal: Append-only event stream + Analytics Agent + metrics + automation rate.

Deliverables:
- `execution_events`/`analytics_events` table writers; SSE endpoint.
- Analytics Agent computes leads, conversion, revenue (demo), automation rate; writes `metric_updated`.
- AI Automation Rate formula implemented and documented.

Verification: live feed reflects real actions; `GET /revenue` returns computed values; automation rate > 0 in demo loop.

### PHASE 23 — Frontend (MVP pages)

Goal: All 17 screens functional against real API; Command Center flagship.

Deliverables:
- Shared component library.
- Pages: Landing, Login, Register, Onboarding, Dashboard, CEO Command Center, Goals, AI Workforce, Agent Details, Leads, Campaigns, Customers, Execution Logs, Approval Center, Analytics, Revenue, Settings.
- Typed API client from OpenAPI.
- SSE live feed; approval buttons wired.

Verification: manual walkthrough; no 500s; approval flow works in UI.

### PHASE 24 — Goals End-to-End Workflow + Critical E2E Test

Goal: Full loop automated + verified.

Deliverables:
- `POST /goals/{id}/execute` triggers AI CEO -> agents -> tools -> analytics -> decision -> approval.
- `tests/e2e/test_full_business_loop.py` (API + Playwright browser).
- Fixes for any break in the chain.

Verification: E2E green in CI.

### PHASE 25 — Leads / Customers / Business Metrics + Approval System

Goal: Entity screens populated; approvals fully wired.

Deliverables:
- Prospecting/Marketing agents write to `leads`/`campaigns`; Finance to `transactions`/`expenses`.
- Customer records from conversions.
- Approval Center fully wired (pending/approved/rejected).
- `GET /revenue`, `/metrics`, `/analytics` return computed values.

Verification: demo business shows real lead/campaign/customer rows; metrics reflect them.

### PHASE 26 — Analytics

Goal: Charts + KPIs + AI Automation Rate.

Deliverables:
- Recharts-based Analytics + Revenue pages fed by `/analytics`, `/revenue`.
- Automation-rate dashboard widget.

Verification: charts render real data; automation rate documented formula verified against DB.

### PHASE 27 — Google Cloud + Production Deployment

Goal: Staging + production on Cloud Run; evidence script.

Deliverables:
- `cloudbuild.yaml`; `scripts/evidence-gcloud.sh`.
- Staging deploy; smoke test; evidence captured.
- Secrets in Secret Manager; Cloud Run connects to Cloud SQL.

Verification: `https://<svc>.run.app/api/v1/health` = 200; logs show real Gemini calls; evidence JSON written.

### PHASE 28 — Testing + E2E Validation (polish)

Goal: Coverage floors met; security tests green.

Deliverables:
- Coverage >= 85% backend, >= 80% frontend.
- Security tests green in CI.
- Contract tests pass.

Verification: CI green badges.

### PHASE 29 — Business / Revenue / Evidence Readiness

Goal: Pricing page, feedback loop, evidence packaged.

Deliverables:
- `/pricing` page (clearly labeled hypothesis, no real payment).
- `POST /feedback` + UI.
- `evidence/` folder populated.
- `evidence/submission-narrative.md` + 3-min demo script.

Verification: demo run produces all evidence artifacts.

### PHASE 30 — Final Polish

- README polished; all docs cross-verified vs implementation (no contradictions).
- Bug fixes from validation run.
- 3-minute product video recorded.
- Final CI green; deployment URL live.

## Priority Enforcement

The single highest priority is **one complete, real business loop**. If a later phase slips, scope is cut from later phases — never the loop.

## Key Dependencies / Order

- PHASE 17 (DB/auth) before PHASE 18 (CRUD) before PHASE 19 (AI CEO) before PHASE 20 (agents) before PHASE 21 (tools/approvals) before PHASE 22 (events/analytics) before PHASE 24 (E2E).
- PHASE 17 also enables frontend auth + onboarding pages (used throughout).

## Highest-Risk Items

1. **Gemini availability / key** — mitigated by env-gated real calls + deterministic fallback (loop always completes offline).
2. **Sensitive action bypass** — mitigated by layered permission + approval gate + dedicated tests.
3. **Cross-tenant data bleed** — mitigated by FK + per-query scoping + integration tests.
4. **Frontend/backend schema drift** — mitigated by OpenAPI-driven typed client + contract tests.
5. **gcloud not installed locally** — deployment uses Cloud Shell / CI (documented in deploy plan).

## What Will Be Built First

1. Repo scaffold: `backend/`, `frontend/`, `docker-compose.yml`, env templates, Dockerfiles, alembic env.
2. Verify `docker compose up --build` runs (backend health 200, frontend loads).
3. DB auth + tenant models + migrations.
4. Auth API + onboard business.

Then proceed through the phases in order above.
