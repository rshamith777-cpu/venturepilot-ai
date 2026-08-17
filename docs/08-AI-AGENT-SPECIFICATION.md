# 08 — AI Agent Specification

**Product:** VenturePilot AI
**Status:** Approved for implementation

---

## 1. Agent Framework Model

Agents are **not** standalone chatbots. They are **specialized workers** with an identity, a constrained purpose, an allow-list of tools, a permission scope, a defined output schema, logging, retry policy, and human-escalation rules. All are coordinated by the AI CEO.

### Base class contract (app/agents/base.py)

```python
class Agent(ABC):
    id: str                          # registry key
    name: str
    purpose: str
    allowed_tools: list[str]         # tool ids
    permission_scope: str            # e.g. "read-write:leads"
    input_schema: Type[BaseModel]
    output_schema: Type[BaseModel]
    max_retries: int = 3
    timeout_seconds: int = 30
    requires_approval_default: bool = False

    @abstractmethod
    async def run(self, task: PlanTask, context: dict) -> AgentRunResult: ...
```

### Execution result envelope

```python
class AgentAction(BaseModel):
    tool_name: str
    input: dict
    output: dict | None
    error: str | None
    approval_required: bool
    approval_id: str | None
    simulated: bool

class AgentRunResult(BaseModel):
    agent_id: str
    task_id: str
    status: Literal["completed","failed"]
    actions: list[AgentAction]
    output: dict | None
    rationale: str
    error: str | None
    prompt_tokens: int
    total_tokens: int
    model: str
```

## 2. Agent Registry

Seeded in DB (agents table) and code.

| Agent ID | Name | Purpose | Allowed Tools | Permission Scope |
|----------|------|---------|---------------|------------------|
| ceo | AI CEO / Orchestrator | Goal interpretation, planning, decisioning | gemini_direct, interpret_goal, create_plan, route_task, analyze_results, make_decision | admin:full (gated by approval layer) |
| research | Market Research Agent | Research market, competitors, trends, opportunities | search_internal, classify_text, summarize | read:internal |
| prospecting | Prospecting Agent | Find and qualify leads | search_leads, score_leads, create_lead, create_campaign | read-write:leads |
| sales_intelligence | Sales Intelligence Agent | Score leads, buying signals, priorities | search_leads, score_leads, update_lead | read-write:leads |
| marketing | Marketing Agent | Campaign/content strategy, offers | create_campaign, compose_campaign, search_leads | read-write:campaigns |
| outreach | Outreach / Follow-up Agent | Prepare & manage authorized outreach | queue_outreach, record_event | read-write:campaigns |
| customer_success | Customer Success Agent | Retention, feedback, churn risk | search_customers, record_feedback, update_customer | read-write:customers |
| finance | Finance Agent | Revenue, expenses, unit economics | record_transaction, record_expense, get_metrics | read-write:finance |
| analytics | Analytics Agent | Performance & campaign analysis | get_metrics, analyze_events, create_decision | read:analytics |

## 3. Agent Execution Lifecycle

```
task_created -> agent_queued
-> agent_started -> [tool_requested -> permission_check -> approval_check?
                  -> tool_called -> tool_completed] x N
-> agent_completed (or agent_failed)
```

Rules:
- Agent selects next tool, never beyond its allowed_tools.
- Before executing any tool: check (agent.permission_scope, tool.required_scope) intersection; mismatch -> task_failed.
- If tool.sensitive: create approval, suspend task until approval_approved (or rejected -> task_failed).
- Tool output validated against output_schema; invalid -> retry up to max_retries, then tool_failed.
- Every tool call + completion -> tool_calls row + execution_event.

## 4. Agent Specs (per-agent)

### 4.1 AI CEO / Orchestrator
- Purpose: interpret goal + context -> strategy; create plan; decompose tasks; route; evaluate results; decide next action; escalate.
- Inputs: goal_id (reads business_goals + businesses), execution_events history.
- Tools: Gemini direct (structured), create_plan, route_task, analyze_results, make_decision.
- Output schema: PlanSchema {strategy, tasks[]}, DecisionSchema {rationale, action_type, requires_approval, suggested_params}.
- Permissions: full plan control; sensitive outputs still routed through approvals (never self-approve).
- Escalation: any goal failing to progress 3 cycles -> decision_created requires_approval=true recommending owner review.

### 4.2 Research Agent
- Purpose: market & competitor research for segment/campaign strategy.
- Tools: search_internal, summarize, classify_text.
- Output: ResearchResult {segments, competitors, opportunities, rationale}.
- Sensitive: none.

### 4.3 Prospecting Agent
- Purpose: generate candidate leads from the lead pool / demo data.
- Tools: create_lead, score_leads, search_leads.
- Output: LeadProspects {leads_created, lead_ids, segment_breakdown}.
- Sensitive: lead creation is non-sensitive (read-write scope).

### 4.4 Sales Intelligence Agent
- Purpose: score leads, identify buying signals, recommend priorities.
- Tools: score_leads, search_leads, update_lead.
- Output: LeadScores {by_lead_id: {score, why}}.
- Sensitive: none (internal scoring only).

### 4.5 Marketing Agent
- Purpose: build a campaign strategy + offer.
- Tools: create_campaign, compose_campaign, search_leads.
- Output: CampaignPlan {campaign_name, channel, strategy, budget, rationale}.
- Sensitive: budget allocation above threshold -> approval required.

### 4.6 Outreach / Follow-up Agent
- Purpose: queue (never auto-send) outreach sequences. In demo, simulate engagement events.
- Tools: queue_outreach, record_event.
- Output: OutreachResult {messages_queued, expected_reach, rationale}.
- Sensitive: queue_outreach to external channels -> approval_required=true by policy.

### 4.7 Customer Success Agent
- Purpose: analyze feedback, retain customers, churn risk.
- Tools: search_customers, record_feedback, update_customer.
- Output: CxSummary {churn_risk_customers, feedback_themes, actions}.
- Sensitive: update_customer churn flag is internal; changing billing status -> approval.

### 4.8 Finance Agent
- Purpose: track transactions/expenses and compute unit economics.
- Tools: record_transaction, record_expense, get_metrics.
- Output: FinanceSummary {revenue, expenses, cpa, notes}.
- Sensitive: recording real payments -> approval required (demo entries allowed with simulated=true).

### 4.9 Analytics Agent
- Purpose: consume events -> produce metrics + feed decision engine.
- Tools: get_metrics, analyze_events, create_decision.
- Output: AnalyticsReport {metrics, kpis, insight}; writes analytics_events + metric_updated.

## 5. Permission System (agent + tool matrix)

```
Permission scopes (expandable):
  read:internal, read:leads, read-write:leads, read-write:campaigns,
  read-write:customers, read-write:finance, read:analytics, admin:full
```

Tool definitions declare:
- required_scope: str
- sensitive: bool (forces approval)
- simulated_ok: bool (may run in demo mode)
- budget_limit_cents: int | None

Approval policy engine:
```
if tool.sensitive or spend > budget_limit or action in [external_message, price_change, destructive]:
    approval_required = True
```

## 6. Retry & Failure Behavior

- Per-tool: exponential backoff (250ms, 500ms, 1000ms), max_retries=3.
- Persistent failure: log tool_failed; agent marks task failed with error.
- AI CEO detects >=2 failed tasks for a goal within a cycle -> decision_created recommending retry/fallback (or human escalation).
- Agent run timeout: hard-kill at timeout_seconds; logged agent_failed.

## 7. Logging & Observability

Every agent run writes:
- agent_runs row (input/output snapshots, token counts, model, status).
- agent_actions rows (one per tool call with approval status).
- execution_events (agent_started/completed/failed, tool_called/completed/failed).
- analytics_events (token/cost attribution keys).

PII: never log raw lead emails in detail; store IDs/aggregates only.

## 8. Structured Outputs (Gemini)

- All Gemini calls pass a response_schema (Pydantic -> JSON Schema).
- Validator rejects out-of-schema; triggers retry then deterministic fallback.
- Prompts versioned in app/prompts/ with template variables; no secrets in prompts.

## 9. AI Safety Boundaries

- Agent -> Requested Action -> Permission Check -> Approval Check -> Execute/Reject.
- No chain-of-thought returned; concise rationale stored only.
- No agent may self-approve; no agent may change pricing/roles/deletes.
- Sensitive tool writes must have a matching approval record (enforced in tools layer).

## 10. Agent Registry Discovery

```
GET /api/v1/agents          -> list
GET /api/v1/agents/{id}     -> detail + runs + stats
GET /api/v1/agent-runs      -> runs (filterable)
```

## 11. E2E Trace Mapping

| AC | Agent step |
|----|-----------|
| AC-3 | CEO create_plan -> >=2 task_created |
| AC-4 | Agent -> tool -> tool_called + tool_completed |
| AC-5 | Analytics Agent -> metric_updated |
| AC-6 | CEO make_decision -> decision_created |
| AC-7 | Outreach/Marketing sensitive tool -> approval_requested |
| AC-10 | End-to-end test drives CEO->Marketing->Prospecting->Analytics->Decision->Approval |
