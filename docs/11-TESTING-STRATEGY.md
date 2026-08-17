# 11 — Testing Strategy

**Product:** VenturePilot AI
**Status:** Approved for implementation

---

## 1. Testing Philosophy

- Test the **real loop**, not mocks of the whole stack. E2E automation is mandatory.
- **No fabricated evidence:** tests assert real DB rows + events, not stubbed returns.
- Coverage floors: backend 85% line; agent logic 90%; critical path E2E 100%.
- Fast feedback: unit tests < 10s; integration < 30s; E2E < 60s (parallel).

## 2. Test Layers

| Layer | Tooling | Scope |
|-------|---------|-------|
| Unit (backend) | pytest, pytest-asyncio | agents, tools, schemas, utils |
| Unit (frontend) | Jest + React Testing Library | components, hooks, API client |
| Integration (API) | pytest + httpx AsyncClient + SQLAlchemy test DB fixture | all /api/v1 routes against real Postgres |
| Agent | pytest (mock Gemini) | task decomposition, tool gating, approval path, retries |
| Tool | pytest | permission checks, result validation, event logging |
| Contract (API) | pytest + openapi-schema-validator | responses match openapi.json |
| Security | pytest + bandit, pip-audit, npm audit | tenant isolation, approval gating, rate limit, JWT expiry, secrets in bundle |
| E2E (browser) | Playwright | full loop via UI |
| E2E (API) | pytest + httpx (no browser) | same loop via API for CI speed |

## 3. Test Data Strategy

- Isolated **PostgreSQL test DB** (`venturepilot_test`) created/dropped per session via fixture.
- No production data in tests.
- Demo businesses explicitly created with `demo_mode=true` where simulation is exercised.
- Factories via `factory-boy` for User, Business, Goal, Lead, Campaign, Approval, ExecutionEvent.

## 4. Critical E2E Test (must pass)

**Name:** `test_full_business_loop_e2e`

Steps:
1. POST /api/v1/auth/register -> 201 + access token.
2. POST /api/v1/business (demo_mode true) -> 201 + business_id.
3. POST /api/v1/goals "Get me 20 new customers this month" -> 201.
4. POST /api/v1/goals/{id}/execute -> 202 (AI CEO queued).
5. Poll until plan_created event; assert >=2 task_created events.
6. Poll until agent_started -> tool_called -> tool_completed (at least 1 tool per task).
7. Assert analytics_events/metrics updated (>=1 metric_updated).
8. Assert a decision_created event with rationale.
9. If decision requires_approval=true AND approval pending -> assert approval_requested; POST /approvals/{id}/approve -> 200.
10. Assert a subsequent task_created/tool_called (next action cycle).
11. Assert no fabricated rows: every event has real created_at; simulated=true only where demo_mode=true.

## 5. Agent Tests

- test_ceo_interprets_goal: mock Gemini -> valid PlanSchema -> plan persisted, tasks created.
- test_ceo_invalid_output_fallback: mock Gemini invalid JSON -> retry -> fallback plan used.
- test_outreach_requires_approval: Outreach agent attempts queue_outreach (sensitive) -> blocked -> approval_requested created.
- test_agent_scope_violation: Prospecting agent requests finance-scoped tool -> rejected -> task_failed.
- test_tool_retry_on_failure: tool raises -> 3 retries logged -> final tool_failed.

## 6. Tool Tests

- permission check allow/deny for each tool/scope pair.
- output schema validation (valid + invalid).
- event logging (tool_called + tool_completed persisted).
- simulation flag (demo business -> simulated=true).

## 7. Database Tests

- test_tenant_isolation: user A cannot read business B's goals.
- test_fk_enforced: no orphan rows.
- test_append_only_events: cannot UPDATE execution_events.
- test_migration_idempotent: alembic upgrade head twice -> no error.

## 8. Security Tests

- test_secret_not_in_frontend_bundle: grep built JS for GEMINI_API_KEY/GOOGLE_* -> none.
- test_jwt_expiry: expired token -> 401.
- test_rate_limit: > threshold -> 429.
- test_approval_gates_sensitive_tool.
- test_no_pii_in_event_detail.
- test_destructive_action_blocked.

## 9. Frontend Tests

| File | Concern |
|------|---------|
| components/StatusBadge.test.tsx | renders enum -> color + label |
| components/ActionPanel.test.tsx | approve/reject calls API + disables |
| components/EventFeed.test.tsx | renders events sorted; simulated badge |
| hooks/useExecutionFeed.test.ts | SSE + polling fallback |
| lib/api.test.ts | typed client against OpenAPI types |

## 10. CI Pipeline (.github/workflows/ci.yml)

1. backend: ruff check, mypy, pytest --cov=app -q -> fail <85%.
2. frontend: npm run lint, tsc --noEmit, jest, playwright test.
3. security: bandit -r app, pip-audit, npm audit --audit-level=high.
4. contract: openapi-schema-validator against captured OpenAPI.
5. build: docker compose config -q validates; alembic upgrade head --sql dry-run.

## 11. Test Pyramid (target)

```
E2E        5%   (critical loop x2: API + browser)
Security   5%
Contract   5%
Integration 40%
Unit       45%
```

## 12. Evidence for Hackathon

- Test report artifacts in `tests/reports/`.
- Playwright trace + video for critical E2E (artifact link in `14-HACKATHON-EVIDENCE.md`).
- CI badge in README.
- Coverage report snapshot.

## 13. Naming Conventions

- Files: test_<module>.py, test_<feature>.spec.ts.
- Markers: @pytest.mark.e2e, @pytest.mark.security, @pytest.mark.slow.
- Run subsets: pytest -m "not e2e" -q; pytest -m security -q.

## 14. Local Running

```
# backend
cd backend
pip install -r requirements-dev.txt
pytest -q
# with real Gemini (optional, env-gated)
GEMINI_API_KEY=... pytest -m "not offline" -q

# frontend
cd frontend
npm install
npm test
npx playwright test

# with docker
docker compose up --build   # then run browser E2E against localhost
```
