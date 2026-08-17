# 07 — API Specification

**Base URL:** `/api/v1`
**Auth:** `Authorization: Bearer <access_jwt>` (HttpOnly cookie + header). Refresh token rotates.
**Status:** v1

---

## 1. Conventions

- JSON only (`application/json`).
- Envelope: success `{ data, meta }`; errors RFC 7807 `application/problem+json`.
- Pagination: `?limit=50&offset=0`; response header `X-Total-Count`.
- Tenant scoping: every tenant resource filtered by `business_id`.
- Validation: Pydantic schemas; fail fast.
- Versioning: path `/api/v1/...`. `GET /api/v1/openapi.json` always current.

## 2. Auth

### POST /auth/register
```
Request: { email, password, full_name }
Response 201: { data: { user_id, access_token, refresh_token } }
Errors: 409 if email exists; 400 on validation.
```

### POST /auth/login
```
Request: { email, password }
Response 200: { data: { access_token, refresh_token, user } }
Errors: 401 invalid creds; 429 rate limited.
```

### POST /auth/refresh
```
Request: { refresh_token }
Response 200: { data: { access_token, refresh_token } }  // old refresh invalidated
Errors: 401 invalid/expired.
```

### GET /auth/me
```
Response 200: { data: { id, email, full_name, businesses:[{id,name,demo_mode,role}] } }
```

## 3. Business

### POST /business
```
Request: { name, industry, description?, website?, currency?, demo_mode }
Response 201: { data: { id, name, demo_mode } }
Note: creates user's first business; user becomes owner.
```

### GET /business
```
Response 200: { data: { id, name, industry, description, website, currency, demo_mode, ai_automation_rate, created_at } }
```

### PATCH /business
```
Request: partial { name, industry, description, website }
Response 200: { data: {...} }
```

## 4. Goals

### GET /goals?status=active&limit=&offset=
```
Response 200: { data:[{ id,title,target_value,target_metric,timeframe,status,progress_value,progress_pct,strategy,created_at }], meta:{total,limit,offset} }
```

### POST /goals
```
Request: { title, target_value, target_metric, timeframe }
Response 201: { data: { id, status:"active" } }
```

### GET /goals/{id}
```
Response 200: { data:{ ..., plan:{id,strategy,tasks:[...]}, progress:{...}, metrics:[...] } }
404 if not owned by business.
```

### POST /goals/{id}/execute
```
Response 202: { data: { plan_id, status:"planning" } }
Triggers AI CEO background job.
```

## 5. Plans & Tasks

### GET /plans/{id}
```
Response 200: { data:{ id, goal_id, strategy, tasks_json, status, created_at } }
```

### GET /tasks?goal_id={id}&status=&limit=&offset=
```
Response 200: { data:[{ id, plan_id, agent_id, title, priority, status, input_json, output_json, error, approval_id, created_at, started_at, completed_at }] }
```

## 6. Agents

### GET /agents
```
Response 200: { data:[{ id, name, purpose, allowed_tools, permission_scope, status, last_run_at }] }
```

### GET /agents/{id}
```
Response 200: { data:{ ..., runs:[...], stats:{runs, success_rate, avg_tokens, total_tokens, models_used} } }
```

### GET /agent-runs?agent_id=&status=&limit=&offset=
```
Response 200: { data:[{ id, agent_id, goal_id, plan_task_id, status, input_json, output_json, started_at, completed_at, error, prompt_tokens, total_tokens, model }] }
```

## 7. Execution Events

### GET /execution-events?business_id=&type=&limit=&offset=
```
Response 200: { data:[{ id, type, actor, status, detail, simulated, goal_id, task_id, agent_id, agent_run_id, approval_id, created_at }], meta:{...} }
Header X-Total-Count.
```

### GET /execution-events/stream?business_id= (SSE)
```
event: execution_event
data: { "type":"tool_completed", ... }
```

## 8. Approvals

### GET /approvals?status=pending&limit=&offset=
```
Response 200: { data:[{ id, action, agent_id, reason, ai_recommendation, expected_impact, risk_level, status, requested_at }] }
```

### GET /approvals/{id}
```
Response 200: { data:{ ...full... } }
```

### POST /approvals/{id}/approve
```
Request: { review_note? }
Response 200: { data:{ status:"approved", approved_at } }
Triggers pending sensitive action.
```

### POST /approvals/{id}/reject
```
Request: { review_note? }
Response 200: { data:{ status:"rejected", reviewed_at } }
```

## 9. Leads

### GET /leads?status=&segment=&score_min=&limit=&offset=
```
Response 200: { data:[{ id, business_id, source, name, company, email, phone, segment, status, created_at }] }
```

### GET /lead-scores?lead_id={id}
```
Response 200: { data:[{ lead_id, score, rationale, scored_by, created_at }] }
```

## 10. Campaigns

### GET /campaigns?status=&limit=&offset=
```
Response 200: { data:[{ id, name, channel, status, budget_cents, spend_cents, target_metric, target_value, leads, conversions, roi }] }
```

### POST /campaigns
```
Request: { name, channel, budget_cents, target_metric, target_value, strategy_json }
Response 201: { data:{ id, status:"draft" } }
```

### GET /campaigns/{id}
```
Response 200: { data:{ ..., events:[...] } }
```

## 11. Customers

### GET /customers?status=&limit=&offset=
```
Response 200: { data:[{ id, name, email, plan_value_cents, currency, status, ltv_cents, churn_risk, created_at }] }
```

## 12. Analytics

### GET /analytics?from=&to=&limit=&offset=
```
Response 200: { data:{
  goal_progress:[{date,value,target}],
  conversion_funnel:[{stage,count,rate}],
  channel_performance:[{channel,spend_cents,conversions,cpc_cents}],
  revenue_trend:[{date,revenue_cents}],
  lead_score_dist:[{bucket,count}]
} }
```

## 13. Revenue / Metrics

### GET /revenue?from=&to=
```
Response 200: { data:{
  revenue_cents, expenses_cents, profit_cents, margin_pct,
  cac_cents, ltv_cents, marketing_spend_cents,
  ai_automation_rate, human_interventions, ai_operations
} }
```

### GET /metrics
```
Response 200: { data:{ kpi:[{key,value,delta,trend}], updated_at } }
```

## 14. Decisions

### GET /decisions?business_id=&goal_id=&limit=&offset=
```
Response 200: { data:[{ id, goal_id, agent_id, rationale, action_type, requires_approval, applied, created_at }] }
```

### GET /decisions/latest?business_id=&goal_id=
```
Response 200: { data:{ ...decision..., associated_approval:{id,status} } | null }
```

## 15. Tools

### GET /tools
```
Response 200: { data:[{ name, required_scope, sensitive, simulated_ok, description }] }
```

### POST /tools/{tool_name}/execute
```
Request: { input: {...} }
Response 200/403: executes if permitted+approved; 403 + approval_id if sensitive pending.
```

## 16. Feedback

### POST /feedback
```
Request: { goal_id, rating(1..5), comment }
Response 201: { data:{ id } }
```

## 17. Error Schema (RFC 7807)

```
{
  "type": "https://venturepilot.ai/docs/errors#validation-error",
  "title": "Validation Error",
  "status": 400,
  "detail": "target_value must be > 0",
  "instance": "/api/v1/goals",
  "errors": { "target_value": ["must be greater than 0"] },
  "request_id": "req_123"
}
```

## 18. Rate Limits

| Endpoint | Limit |
|----------|-------|
| /auth/login, /auth/register | 5 req/min/IP |
| General API | 300 req/min/user-token |
| SSE stream | 1 concurrent/user |

Exceeded -> `429 Too Many Requests` + `Retry-After`.

## 19. OpenAPI

`GET /api/v1/openapi.json` served at runtime (FastAPI auto-gen). Contract tests validate responses against it.
