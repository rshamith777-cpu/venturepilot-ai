# 10 — Security Specification

**Product:** VenturePilot AI
**Status:** Approved for implementation

---

## 1. Threat Model Summary

| Asset | Threat | Mitigation |
|-------|--------|------------|
| User/tenant data | Cross-tenant access | business_id FKs + per-query filtering; integration tests |
| Credentials (DB, JWT, Gemini) | Secret leakage in code/logs/frontend | env/Secret Manager; structured logging masks secrets |
| Auth tokens | Session hijacking/theft | HttpOnly Secure SameSite cookies; short access TTL; refresh rotation |
| API abuse | Brute force / DoS | rate limiting; 429 responses |
| Sensitive actions | Unauthorized external outreach/payment | permission gate + approval gate on all sensitive tools |
| PII | Exposure in logs/responses | masking; no emails in event detail |
| AI outputs | Hallucinated/malicious plan | JSON schema validation; deterministic fallback |
| Agents/tools | Privilege escalation | allow-list of tools per agent; scope intersection enforced |

## 2. Authentication

- Email + password with **bcrypt** (cost 12).
- JWT access: 15-min expiry, signed HS256 with `JWT_SECRET` (Secret Manager in prod).
- Refresh: 7-day, rotated per use; stored hashed in `refresh_tokens`; old token invalidated.
- Cookies: `access_token` HttpOnly+Secure+SameSite=Lax, `Path=/`; `refresh_token` HttpOnly+Secure+SameSite=Strict.
- Password reset: email token (Resend/SES stub in demo).

## 3. Authorization

- RBAC per business: `role` in `{owner, admin, member}` (table `user_businesses`).
- Capabilities:
  - owner: full incl. members, billing, delete business.
  - admin: CRUD entities; cannot delete business or manage roles.
  - member: read/write own entity records; read-only settings.
- Agent/tool scope intersection enforced before every tool call.
- Sensitive tools additionally require an approval record.

## 4. Tenant Isolation

- Every user-scoped table has `business_id` FK; ALL queries filter by it.
- ORM helper: `get_current_business` dependency injects the verified business for the JWT user.
- FK constraints enforce no orphans cross-tenant.
- Integration tests: user A querying business B returns 403/empty.

## 5. Secrets Management

- `.env` is gitignored; `.env.example` shipped (placeholders only).
- Local: `.env` read by backend + docker-compose.
- Production/Staging: **Secret Manager**; Cloud Run mounts as env vars (no plaintext in `service.yaml`).
- `GEMINI_API_KEY`, `JWT_SECRET`, DB password live ONLY in Secret Manager.
- Rotation: documented runbook; rotate quarterly or on incident.

## 6. Input Validation & Injection Protection

- All API inputs validated via **Pydantic v2** (strict; no extra fields).
- **SQL injection**: SQLAlchemy ORM (parameterized); no raw string SQL.
- **XSS**: Next.js auto-escaping; no `dangerouslySetInnerHTML` on user data.
- **Path traversal**: no user-controlled file paths in MVP.
- **Command injection**: no shell calls from user input.

## 7. CORS & HTTP Hardening

- CORS allowlist: only the frontend origin (env `FRONTEND_ORIGIN`).
- Security headers (via FastAPI middleware):
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: no-referrer`
  - `Content-Security-Policy: default-src 'self'; ...`
- Force HTTPS in prod (Cloud Run TLS).

## 8. Rate Limiting & Abuse

- slowapi rate limiter (Redis-backed) on auth: 5 req/min/IP; 5 login/min/IP.
- General API: 300 req/min/user-token.
- SSE: 1 concurrent/user.
- Exceeded -> 429 + `Retry-After`.

## 9. AI Safety & Permission Boundaries

- Agents declare `allowed_tools`; framework refuses any other tool.
- Tools declare `required_scope` + `sensitive`; framework checks intersection before execution.
- Sensitive tools (external message, payment, pricing, delete) require an **approval record** before execution — enforced in `tools/__init__.py` gate.
- AI CEO logically has admin scope but never self-approves; sensitive decisions create `approval_requested`.

## 10. Audit Logging

Append-only tables: `audit_log`, `execution_events`, `analytics_events`, `tool_calls`.

`audit_log` captures security-relevant events:
- `approval.granted`, `approval.rejected`
- `auth.login_success`, `auth.login_failed`
- `business.created`, `business.deleted`
- `role.changed` (future), `pricing.changed` (future)

Each row: `request_id`, `user_id`, `business_id`, `actor_type`, `action`, `detail` (JSON, PII-masked), `ip` (masked), `created_at`.

## 11. PII Handling

- Lead/customer emails are stored (required) but:
  - Never logged in `execution_events.detail` (store `lead_id` only).
  - Masked in any aggregated analytics.
  - Exported only with consent trail (future).
- No health/other sensitive categories in MVP.

## 12. Error Handling (security)

- 4xx: safe, user-facing messages.
- 5xx: `request_id` returned; no stack trace to client; full detail to Cloud Logging.
- Never expose: SQL errors, internal paths, stack traces, raw Gemini responses.

## 13. Dependency & Supply Chain

- Pin dependencies (`requirements.txt` with hashes where feasible; `package-lock.json`).
- `pip-audit` + `bandit` in CI.
- `npm audit` in CI.
- GitHub secret scanning; pre-commit `detect-secrets` hook.

## 14. CI/CD Security

- GitHub Actions with `GOOGLE_APPLICATION_CREDENTIALS` from GitHub OIDC federation (no long-lived keys).
- Build runs: pytest, ruff, mypy, bandit, pip-audit, npm audit.
- Secret scanning via GitHub + `detect-secrets` pre-commit hook.

## 15. Local `.env.example` (no secrets)

```
ENVIRONMENT=local
DATABASE_URL=postgresql+asyncpg://venturepilot:dev@db:5432/venturepilot_dev
GEMINI_API_KEY=local-only-placeholder-not-real
JWT_SECRET=dev-insecure-change-me-minimum-32-chars
NEXT_PUBLIC_API_BASE=http://localhost:8000/api/v1
FRONTEND_ORIGIN=http://localhost:3000
REDIS_URL=redis://redis:6379/0
```

## 16. Incident Response (runbook excerpt)

1. Alert fires (Cloud Monitoring).
2. Engineer queries `logs:request_id="..."` in Cloud Logging.
3. Correlate: execution_event -> agent_run -> tool_call -> decision -> approval.
4. Credential compromise suspected -> rotate `JWT_SECRET` + `GEMINI_API_KEY` in Secret Manager; revoke active refresh tokens; notify users (future).
5. Post-mortem template in `docs/`.

## 17. Security Acceptance Tests (automated)

- `test_tenant_isolation.py`: user A cannot read business B's goals.
- `test_approval_required.py`: sensitive tool returns 403 + creates approval when none exists.
- `test_jwt_expiry.py`: expired token -> 401.
- `test_rate_limit.py`: >5 logins/min -> 429.
- `test_secret_not_in_frontend.py`: grep built bundle for `GEMINI_API_KEY`/`GOOGLE_*` -> none.
- `test_no_pii_in_events.py`: execution_events.detail has no email fields.
- `test_destructive_action_blocked.py`: no agent can call delete/drop tools.
