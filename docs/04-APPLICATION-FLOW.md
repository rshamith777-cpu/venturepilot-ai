# 04 — Application Flow

**Product:** VenturePilot AI
**Status:** Approved for implementation

---

## 1. Primary Business Flow (the core loop)

This is THE flow that must work end-to-end.

```
1. User registers, logs in, creates business.
2. User defines business goal ("Get me 20 new customers this month").
3. AI CEO analyzes the goal.
4. AI CEO generates a strategy + plan.
5. AI CEO breaks the plan into tasks (>= 2 tasks).
6. AI CEO routes tasks to specialized agents.
7. Agents execute permitted actions via tools.
8. Tools call backend/DB/Gemini; every call recorded.
9. Results are stored in entities (leads, campaigns, etc.).
10. Analytics Agent evaluates results + updates metrics.
11. AI CEO creates a next-action decision (rationale).
12. Human approves if the action is sensitive.
13. Authorized action executes.
14. Business metrics update.
15. Execution history remains visible; loop continues.
```

## 2. Flow Diagrams (textual)

### 2.1 Authentication & Business Onboarding

```
Unauthenticated user
  -> GET /login or /register
  -> POST /api/v1/auth/register {email, password, name}
     -> create user, issue JWT + set cookie
  -> POST /api/v1/auth/login {email, password} -> 200 + JWT cookie
  -> GET /onboard/business (authed, no existing business)
  -> POST /api/v1/business {name, industry, description, website, demo_mode}
     -> create business; user becomes owner
  -> redirect /dashboard
```

### 2.2 Goal -> AI CEO Orchestration

```
User POST /api/v1/goals {title, target_value, target_metric, timeframe}
  -> create business_goals row
  -> execution_event(type=goal_created)
  -> enqueue background_task "run_ai_ceo(goal_id)"
  -> 202 Accepted {goal_id, plan_id: null, status: "planning"}

Background task run_ai_ceo(goal_id):
  1. load business context + goal
  2. Gemini goal-interpret -> PlanSchema {strategy, tasks[]}
     -> execution_event(plan_created)
  3. persist goal_plans + plan_tasks
  4. for each task: execution_event(task_created)
```

### 2.3 Agent Run

```
run_agent_task(task_id):
  -> execution_event(agent_started)
  -> agent.select_tool(task_input)
  -> for tool_call in tool_sequence:
      -> permission_check(agent.scope, tool.required_scope)
      -> if tool.sensitive: create approval; wait APPROVED (else suspend)
      -> tool.execute(input) -> execution_event(tool_called)
      -> result = tool.validate(output)
         -> execution_event(tool_completed, {result})
         -> on failure: execution_event(tool_failed, {error}); retry or fail task
  -> agent.compose_output -> execution_event(agent_completed)
  -> store agent_actions row
```

### 2.4 Approval Workflow

```
Agent proposes sensitive action OR CEO decides sensitive next step
  -> POST /api/v1/approvals
     {action, agent_id, reason, ai_recommendation, expected_impact, risk_level, goal_id, task_id}
  -> execution_event(approval_requested)
  -> Frontend Approval Center polls GET /api/v1/approvals?status=pending
  -> Human POST /api/v1/approvals/{id}/approve or /reject
  -> execution_event(approval_approved | approval_rejected)
  -> if approved: proceed to execute tool/action
```

### 2.5 Analytics + Decision Cycle

```
After agent_completed events:
  -> Analytics Agent (triggered)
     -> read execution_events + leads + campaigns + transactions
     -> compute metrics -> analytics_events + metric_updated events
  -> AI CEO Decision step:
     -> Gemini analyze metrics + goal progress + events
     -> decision_created {rationale, action_type, sensitive, requires_approval}
     -> if action needed:
         -> sensitive? approval_requested -> execute on approval
         -> else: task_created -> run_agent_task (loop)
```

### 2.6 Live Execution Feed

```
Any execution_event write also:
  -> publish to Redis pubsub "exec:{business_id}"
Frontend Command Center:
  -> SSE /api/v1/execution-events/stream?business_id=X
  -> renders events in real time
Fallback: poll GET /api/v1/execution-events?business_id=X&limit=50
```

## 3. UI Page-to-API Mapping

| Screen | Data From | Mutations |
|--------|-----------|-----------|
| Landing | (public) | — |
| Login/Register | /api/v1/auth/* | login/register |
| Business Onboarding | (authed, no business) | POST /api/v1/business |
| Dashboard | /api/v1/business, /api/v1/goals?status=active, /api/v1/metrics | create goal |
| AI CEO Command Center | /api/v1/goals/{id}, plans/{id}, /api/v1/tasks?goal_id=, /api/v1/decisions/latest, /api/v1/approvals?status=pending, /api/v1/metrics, SSE stream | approve/reject |
| Goals | GET /api/v1/goals | POST /api/v1/goals, POST /api/v1/goals/{id}/execute |
| AI Workforce | GET /api/v1/agents, /agent-runs | — |
| Leads | GET /api/v1/leads, /lead-scores | — |
| Campaigns | GET /api/v1/campaigns | — |
| Customers | GET /api/v1/customers | — |
| Execution Logs | GET /api/v1/execution-events | — |
| Approval Center | GET /api/v1/approvals?status=pending | approve/reject |
| Analytics | GET /api/v1/analytics | — |
| Revenue/Metrics | GET /api/v1/revenue, /metrics | — |
| Settings | GET /api/v1/business, /users/me | PATCH business |

## 4. Critical Path Invariants

- Every agent/tool action -> exactly one persisted execution_event.
- Every sensitive action -> approval record before execution.
- Every AI decision -> stored in decisions table with rationale.
- Every metric change -> analytics_events write.
- No fabricated data: demo_mode businesses have simulated=true; real businesses never produce simulated events.

## 5. Error Propagation

```
Gemini error -> retry(3) -> failure -> task_failed event -> CEO detects ->
  recommendation: "Retry plan with fallback strategy" -> task_created (new)
Tool error -> retry(3) -> failure -> tool_failed event -> agent_completed(status=failed)
DB error -> transaction rollback -> 503 returned with request_id -> UI error banner
Invalid output -> validation guard rejects -> decision_created {failed, rationale}
```

## 6. Event Type Catalog (authoritative for execution_events.type)

```
goal_created | goal_progress
plan_created | plan_approved
task_created | task_started | task_completed | task_failed
agent_queued | agent_started | agent_completed | agent_failed
tool_called | tool_completed | tool_failed
decision_created
approval_requested | approval_approved | approval_rejected
metric_updated
campaign_started | campaign_completed
lead_created | lead_updated | lead_scored
customer_created | customer_updated
transaction_recorded
```

## 7. Acceptance Trace

- AC-2 (plan produced) <- step 3, plan_created event.
- AC-3 (>=2 tasks) <- step 4, task_created x N.
- AC-4 (tool call = event) <- 2.3 tool_called + tool_completed.
- AC-5 (metric updated) <- 2.5 metric_updated.
- AC-6 (decision w/ rationale) <- 2.5 decision_created.
- AC-7 (sensitive gated) <- 2.4 approval_required path.
- AC-10 (E2E test) <- automation test drives this whole flow.
