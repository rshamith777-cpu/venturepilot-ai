# 03 — System Architecture

**Product:** VenturePilot AI
**Status:** Approved for implementation

---

## 1. Overview

VenturePilot is a layered, multi-agent AI business operating system. Core invariant:

> A business goal becomes a real, auditable, continuously executing plan through an AI CEO that delegates to specialized AI agents, acts through a permission-checked tool layer, measures results, and decides the next action — with humans keeping authority over sensitive decisions.

The architecture enforces auditability, tenant isolation, permission boundaries, and graceful failure at every layer.

## 2. High-Level Logical Architecture

```
+--------------------------------------------------------------+
|  USER (Browser)                                              |
|  HTTPS                                                       |
+----------+----------------+-------------+----------------+
| Next.js  |   FastAPI API  | AI CEO      | Tool Layer    |
| App Rtr  |   /api/v1/*    | (Plnr/Rtr)  | (+Permission) |
+----------+----------------+-------------+----------------+
| Frontend |                |             | PostgreSQL     |
| (SSR/SG) | AuthN/AuthZ(JWT)            | (Postgres+Redis)|
+-----------------+-----------+-----------+----------------+
                  | Auth      | Agents      | External APIs /
                  | Layer     | (Research,  | Demo Simulator
                  |           | Prospecting,| (clearly labeled)
                  |           | Marketing...)              |
                  +-----------|----------+----------------+
                              | Tool Calls /
                              | Actions
                              v
```

### Cross-cutting layers

- Execution Event System — every agent/task/tool/decision emits an event persisted to PostgreSQL and streamed to the frontend.
- Analytics — consumes events, updates business metrics and AI automation rate.
- Decision Engine — AI CEO re-evaluates results -> new decision/approval -> next cycle.

## 3. Deployment Physical Architecture (Google Cloud)

```
Internet
  |
  v
Cloud Run HTTPS (TLS terminated)
  |-- Service: frontend (Next.js SSR)
  |-- Service: backend (FastAPI), concurrency=80
  |       |
  |       v
  |   Cloud SQL (PostgreSQL HA, private IP)
  |       |
  |   Serverless VPC Access connector
  |
  |   Secret Manager --> env-injected (no keys in code)
  |
  Google AI (Gemini API) <-- key from Secret Manager
  |
  Cloud Logging  (structured logs)
  Cloud Monitoring (metrics/dashboards/alerts)
  Artifact Registry (images)
  Cloud Build (CI/CD)
```

### Local development

```
docker-compose
  |-- frontend :3000
  |-- backend :8000
  |-- db (Postgres) :5432
  |-- redis :6379
```

## 4. Component Breakdown

| Component | Responsibility | Owner |
|-----------|----------------|-------|
| frontend/ | Landing, auth, dashboard, Command Center, approvals, feeds | Next.js |
| backend/app/api/ | Versioned REST/OpenAPI routes | Backend |
| backend/app/core/ | Config, security, logging, middleware | Backend |
| backend/app/services/ceo.py | AI CEO orchestration | AI |
| backend/app/agents/ | Agent base + registry + implementations | AI |
| backend/app/tools/ | Tool base + registry + permission gate | AI |
| backend/app/models/ | SQLAlchemy models (tenant-aware) | Backend |
| backend/app/schemas/ | Pydantic schemas | Backend |
| backend/app/db/migrations/ | Alembic migrations | Backend |
| tests/ | Unit, integration, agent, API, E2E | All |

## 5. Key Design Principles

1. Single source of truth: backend is system of record; frontend is stateless viewer/actor.
2. No fabrication: every metric/event/decision derived from real persisted state; simulated items flagged `simulated=true`.
3. Permission-first: tools refuse unless agent+goal permit; sensitive tools need approval.
4. Auditability by construction: execution_events is append-only; approvals mutate only their own status.
5. Resilience: any Gemini/tool failure captured as an event and surfaced to the AI CEO — never a silent crash.
6. Tenant isolation: business_id on all tables + per-query filtering.

## 6. Data Flow (end-to-end)

1. Frontend POSTs /api/v1/goals -> backend creates business_goals row + execution_event(goal_created).
2. Backend enqueues AI CEO background job (returns 202 + run_id).
3. AI CEO calls Gemini -> interprets goal -> emits plan_created.
4. Persists goal_plans + plan_tasks; emits task_created per task.
5. Router selects agent -> emits agent_queued -> agent_started.
6. Agent requests tool -> permission check -> if sensitive, create approval, wait for APPROVED.
7. Tool executes -> execution_event(tool_called) + (tool_completed|tool_failed).
8. Agent emits agent_completed; results written to agent_actions/leads/transactions/campaigns.
9. Analytics Agent consumes events -> updates analytics_events/metrics -> metric_updated.
10. AI CEO calls Gemini -> decision_created (rationale + optional approval).
11. If sensitive next action -> approval_requested; else auto-execute -> cycle repeats.
12. Frontend SSE/polling pushes updated live feed + Command Center state.

## 7. Non-Functional Guarantees

| Property | Target | Mechanism |
|----------|--------|-----------|
| Tenant isolation | 100% | business_id FK + per-query filters; integration tests |
| Audit completeness | 100% | DB triggers / explicit event writes |
| No secret leakage | 100% | structured logging + schema masking |
| Graceful AI failure | >= 99% uptime of loop | retry+fallback deterministic plan |
| API correctness | >= 95% | OpenAPI contract + integration tests |

## 8. Risks & Mitigations

- Gemini hallucinated plan -> JSON schema validation rejects; fallback plan used.
- Sensitive action bypass -> layered gate: permission layer + approval layer; unit tests assert.
- Tenant data bleed -> integration tests assert cross-tenant query returns 403/empty.
- Demo mislabeled -> demo_mode flag + event.simulated flag; UI badges.
