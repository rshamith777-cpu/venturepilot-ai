# 02 — Technical Requirements Document (TRD)

**Product:** VenturePilot AI
**Version:** 1.0
**Status:** Approved for implementation

---

## 1. Technology Choices

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Frontend | Next.js 15 (TypeScript, App Router) | SSR-ready, production SaaS standard, strong typing |
| Styling | Tailwind CSS 3.x | Rapid, consistent, themeable design system |
| Animation | Framer Motion | Polished micro-interactions without bloat |
| Icons | Lucide React | Consistent, accessible icon set |
| Charts | Recharts | Declarative, responsive charts for metrics |
| Backend | Python 3.12 + FastAPI | Type-safe, async, auto OpenAPI, Gemini SDK native |
| ORM | SQLAlchemy 2.x (async) | Mature, flexible, PostgreSQL-idiomatic |
| Migrations | Alembic | Database versioning, reproducible |
| Validation | Pydantic v2 | Request/response schemas, strict validation |
| Database | PostgreSQL 16 | Production-grade, relational, analytics-friendly |
| AI | Google Gemini 2.0/2.5 (via `google-generativeai`) | Required by hackathon; strong structured outputs |
| Auth | JWT access (15 min) + refresh (7 day), bcrypt | Secure, stateless, rotation |
| Authz | Role-based + per-agent tool scopes | Fine-grained permissions |
| Secrets | Google Secret Manager (prod) / env vars (local) | No secrets in code |
| Cloud | Google Cloud Run + Cloud SQL + Secret Manager | Serverless production; meets GCP requirement |
| Container | Docker + docker-compose | Prod parity, one-command local start |
| Tests | pytest (backend), Jest + RTL (frontend), Playwright (E2E) | Full coverage stack |

## 2. Frontend Architecture

- **App Router** (`app/`) with typed routes.
- **Component tree**: `app/components/` (primitives), `app/(dashboard)/` (authed shell), `app/(marketing)/` (landing).
- **State**: React Server Components for data fetch; client components only for interactivity (Command Center live feed, approval toggles).
- **Real-time**: SSE for the execution feed; falls back to polling.
- **API client**: typed hooks generated from OpenAPI (`/api/v1/openapi.json`).

## 3. Backend Architecture

- **Package layout**: `app/main.py` (FastAPI), `app/api/v1/`, `app/core/` (config, security, logging), `app/agents/`, `app/tools/`, `app/models/`, `app/schemas/`, `app/services/`.
- **DI**: FastAPI dependencies for auth, tenant resolution, DB session.
- **Async**: all I/O (DB, Gemini) async (SQLAlchemy 2 async engine + async Gemini).
- **Background tasks**: FastAPI `background_tasks` for long-running agent chains (HTTP returns immediately; progress via SSE/polling).
- **Middleware**: request ID, structured logging, CORS (frontend origin), security headers, rate limiting (slowapi).
- **Error handling**: custom `HTTPException` subclasses; never leak tracebacks.

## 4. AI Architecture

- **AI CEO service** (`app/services/ceo.py`): orchestrates goal→plan→task→agent→tool→decision.
- **Gemini usage**: goal interpretation (JSON), strategy/plans (JSON), agent routing, analytics summarization, decision recommendations.
- **Structured outputs**: JSON schemas supplied per prompt; validator rejects invalid; retry then deterministic fallback.
- **Safety**: no chain-of-thought returned; only concise `rationale` persisted.
- **Rate limits**: per-key Gemini RPM; local queuing; graceful degradation.
- **Cost tracking**: `prompt_tokens` + `total_tokens` recorded per action; model string stored.

## 5. Agent Orchestration

```
Goal → AI CEO → Plan (tasks) → Agent Router → Agent Registry
   → per task: Agent → Tool Registry → Permission Check → Approval Check?
   → Tool Execution → Result Validation → Event Logging → Analytics → Decision
```

- **Agent Registry**: `app/agents/registry.py` maps `agent_id` → Agent class + allowed tools.
- **Tool Registry**: `app/tools/registry.py` maps `tool_id` → Tool + required_scope + `sensitive` flag.
- **Router**: deterministic rules + Gemini routing for ambiguous tasks.
- **Retries**: exponential backoff per tool; max 3; fail task on exhaustion.

## 6. Database Architecture

- Single Postgres DB; **row-level tenant isolation** via `business_id` FKs on tenant tables.
- **Constraints**: FK enforcement, unique indexes on business-scoped keys, check constraints on enums.
- **Migrations**: Alembic, run on startup; prod via migration step.
- **Read replicas**: not required for MVP.

## 7. API Architecture

- Versioned: `/api/v1/...`.
- OpenAPI 3.1 generated from Pydantic schemas.
- Auth: JWT (access 15 min + refresh 7 day) via `Authorization: Bearer`.
- Response envelope: `{ data, meta, error? }`.
- Pagination via `limit`/`offset` + `X-Total-Count`.
- Errors: RFC 7807 `application/problem+json`.

## 8. Authentication

- Email + password with bcrypt (cost 12).
- JWT access: 15-min expiry, signed with `JWT_SECRET` (Secret Manager in prod).
- Refresh: 7-day, rotated per use; stored hashed; old token invalidated.
- Cookies: `access_token` HttpOnly+Secure+SameSite=Lax; `refresh_token` HttpOnly+Secure+SameSite=Strict.

## 9. Authorization

- RBAC per business: `role` ∈ `{owner, admin, member}` in `user_businesses`.
- Agent/tool scope intersection enforced before every tool call.
- Sensitive tools additionally require an approval record.

## 10. Logging

Structured JSON to stdout (Cloud Logging compatible).
Fields: `request_id, timestamp, level, business_id, user_id, goal_id, agent_id, run_id, action, status, latency, error, model, prompt_tokens, total_tokens`.
No secrets, PII masked. Audit trail: `audit_log` for approvals, logins, destructive actions.

## 11. Observability

- Health: `GET /api/v1/health` (DB + Gemini ping) → 200/503.
- `/metrics` (Prometheus): request latency, AI call latency, errors, automation rate.
- Cloud Monitoring dashboards (latency, AI errors, automation rate).

## 12. Security

- HTTPS enforced (Cloud Run TLS).
- CORS allowlist (frontend origin).
- Headers (via `Secure` middleware).
- Rate limiting (slowapi) on auth endpoints.
- Secrets via env (local) / Secret Manager (prod); never in frontend.

## 13. Deployment

- Docker multi-stage for backend + frontend.
- `docker-compose.yml` for local dev.
- Cloud Run service (API) + Cloud Run/Cloud Storage (frontend).

## 14. Scalability

- Stateless API (Cloud Run autoscaling).
- Agent execution async/background — HTTP returns immediately; progress via SSE/polling.
- Postgres single instance for MVP.

## 15. Failure Handling

- Gemini errors: retry + fallback to deterministic plan.
- Network/tool failures: task marked `failed` with error; AI CEO detects pattern.
- Invalid agent output: validation guard rejects, retries, escalates.
- DB failures: return 503 with correlation ID; no partial writes (transactions).
- Timeouts: 30s tool hard limit; 90s agent run timeout.

## 16. Rate Limiting

| Endpoint | Limit |
|----------|-------|
| `/auth/login`, `/auth/register` | 5 req/min/IP |
| General API | 300 req/min/user-token |
| SSE stream | 1 concurrent/user |

## 17. External Integrations

- **MVP**: No real external messaging. Outreach is demo-mode only (simulated engagement events, `simulated=true`).
- **Planned**: Resend/SendGrid (email), Twilio (SMS) — gated behind approval.
- All integrations go through the **Tool Layer** with explicit permission scopes.

## 18. Testing

- Unit: pytest for services, agents, tools, schemas.
- Integration: pytest-asyncio + httpx AsyncClient + SQLAlchemy test DB.
- Agent: mock Gemini; assert task decomposition + tool gating + approval path + retries.
- Tool: permission check, output validation, event logging, simulation flag.
- Contract: API responses match OpenAPI.
- Security: tenant isolation, approval gating, rate limit, JWT expiry, secrets in bundle.
- E2E: Playwright for full loop; API-level E2E for CI speed.

## 19. Environment Management

| Env | DB | Image | Secrets | Auth |
|------|----|-------|---------|------|
| local | Docker Compose Postgres | local build | `.env` | dev JWT |
| staging | Cloud SQL | `staging` tag | Secret Manager | staging JWT |
| production | Cloud SQL (HA) | `prod`/semver | Secret Manager | prod JWT |

`.env.example` shipped (no secrets).

## 20. Compatibility Notes

- Host is Windows (Git Bash). Paths in code use POSIX separators; Docker handles Windows path mapping.
- Local dev uses `docker-compose up` (cross-platform).
