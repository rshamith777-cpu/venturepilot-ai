# VenturePilot AI — Project Brain

## Project Identity

| Field | Value |
|-------|-------|
| Product Name | VenturePilot AI |
| Tagline | The AI Workforce for Small Businesses |
| Product Type | AI-native SaaS / AI business operating system |
| Primary Hackathon Category | Small Business Services |
| Secondary Category | Entrepreneurship & Job Creation |

## Target

Small businesses, solo founders, local businesses, service businesses, early-stage businesses, and businesses without large operational teams.

## Core Idea

A small business owner gives VenturePilot a business objective.

Example:

"I run a local fitness studio. I want 20 new paying customers this month."

VenturePilot does NOT merely answer. It:

```
UNDERSTAND → PLAN → DELEGATE → EXECUTE → MEASURE → DECIDE → APPROVE → ACT → LEARN
```

## Why We Are Building It

Small businesses can't afford marketing, sales, research, analytics, finance, and customer-success teams.

VenturePilot turns AI agents into an operational workforce:

```
Owner → AI CEO → Strategy → AI Workers → Tools → Execution → Analytics → Decision → Approval → Next Action
```

## Hackathon Context

Built for XPRIZE / Devpost — *"Build with Gemini. Ship products that impact the world."* (Small Business Services / Entrepreneurship & Job Creation).

Uses **Google Cloud** (Cloud Run, Cloud SQL, Secret Manager, Logging/Monitoring) and **Gemini** genuinely.

**NEVER FABRICATE**: customers, revenue, testimonials, AI execution logs, API usage, production activity, business metrics. Simulated items are labeled as such.

## Winning Strategy

Demonstrate a REAL small business with a REAL goal, where AI understands → plans → delegates → agents act → tools execute → results measured → AI decides → human approves → AI continues → outcome improves. Quality of the loop beats quantity of features.

## Product Differentiation

Do NOT build: generic AI chatbot, ChatGPT wrapper, static dashboard, fake multi-agent UI, collection of AI chat pages, fake automation demo.

Build: AI BUSINESS WORKFORCE where the user gives an objective and AI coordinates the work (vs. the user clicking buttons or asking a chatbot).

## AI CEO

Central brain; responsibilities: understand business context & goals; analyze constraints; create strategy; create & decompose tasks; select agents & tools; prioritize; evaluate outcomes; detect failures; make next decisions; request human approval; maintain business memory; summarize decisions.

The AI CEO is NOT unrestricted — every action governed by explicit permissions.

## AI Workforce

A coordinated agent architecture (NOT separate chatbots):

1. **Market Research Agent** — research markets, competitors, trends, opportunities.
2. **Prospecting Agent** — find & qualify leads using authorized data sources.
3. **Sales Intelligence Agent** — score leads, identify buying signals, recommend priorities.
4. **Marketing Agent** — create campaigns, content strategies, offers, audience strategies.
5. **Outreach / Follow-up Agent** — prepare & manage authorized outreach and follow-up workflows.
6. **Customer Success Agent** — retain customers, analyze feedback, identify churn risk.
7. **Finance Agent** — track revenue, expenses, unit economics, financial signals.
8. **Analytics Agent** — analyze business performance and campaign outcomes.
9. **AI CEO / Orchestrator** — coordinates everything.

## Core Agent Architecture

```
AI CEO → Planner → Task Decomposer → Agent Router → Agent Registry
→ Specialized Agent → Tool Registry → Permission Check → Tool Execution
→ Result Validation → Event Logging → Analytics → Decision Engine → Approval
```

Every agent run is auditable.

## Human-in-the-Loop

Approval-required actions: spending money, sending external messages, changing pricing, high-impact financial actions, destructive actions, sensitive customer communications, actions outside configured permissions.

**Approval Center** shows: requested action, agent, reason, expected result, risk, AI recommendation, [Approve], [Reject], [Review].

## Business Memory

Structured persistent records: business profile, goals, strategies, decisions, campaigns, leads, customers, results, successful/failed patterns, financial metrics, customer feedback. No uncontrolled memory.

## Core Product Loop (HIGHEST PRIORITY)

```
User → Business → Goal → AI CEO analyzes goal → AI creates strategy
→ Tasks created → Agents selected → Agents execute → Tools called
→ Execution events recorded → Results stored → Analytics generated
→ AI evaluates results → AI creates next decision → Approval if necessary
→ Approved action executes → Business metrics update → Next cycle
```

The implementation is NOT complete until this workflow works end-to-end.

## Required Product Screens

Landing Page · Registration · Login · Business Onboarding · Dashboard · AI CEO Command Center · Goals · AI Workforce · Agent Details · Leads · Campaigns · Customers · Execution Logs · Approval Center · Analytics · Revenue/Business Metrics · Settings.

## AI CEO Command Center (Flagship)

Shows **REAL application state**: current business goal, progress, AI strategy, active tasks, agent status, executions, pending approvals, latest decisions, business metrics, campaign performance, recommended next action, execution timeline.

Example populated from backend:
> AI CEO DECISION: "Lead segment A is converting better than segment B. I recommend reallocating the next outreach cycle toward segment A."
> [APPROVE] [REVIEW]

No hardcoded fake decisions.

## Live Execution Feed

Real execution timeline from actual backend events: `goal_created, plan_created, task_created, agent_started, agent_completed, tool_called, tool_completed, decision_created, approval_requested, approval_approved, approval_rejected, task_failed, metric_updated`. No fabricated logs.

## Business Metrics

Track: revenue, expenses, profit, customers, leads, qualified leads, conversion rate, campaign performance, acquisition cost, marketing spend, AI operations, human interventions.

**AI Automation Rate** = eligible AI-completed actions / total eligible actions. Documented formula. Never manipulated.

## Tech Stack

- Frontend: Next.js 15 + TypeScript
- Styling: Tailwind CSS + Framer Motion
- Charts: Recharts
- Icons: Lucide React
- Backend: Python 3.12 + FastAPI
- ORM: SQLAlchemy 2 (async) + Alembic
- Database: PostgreSQL 16
- AI: Google Gemini (structured outputs)
- Auth: JWT (access 15 min + refresh 7 day), bcrypt
- Authz: Role-based + per-agent tool scopes
- Cloud: Google Cloud (Cloud Run + Cloud SQL + Secret Manager + Logging/Monitoring)

## Architecture

```
Browser → Next.js → FastAPI → Auth → AI CEO → Orchestrator
→ Specialized Agents → Tool Layer → PostgreSQL
→ Execution Events → Analytics → Decision Engine
```

Google Cloud hosts production. Gemini provides intelligence.

## Database (core tables)

users, businesses, user_businesses, business_goals, goal_plans, plan_tasks, agents, agent_runs, agent_actions, tool_calls, execution_events, leads, lead_scores, campaigns, campaign_leads, customers, transactions, expenses, messages, decisions, approvals, feedback, analytics_events, audit_log, ai_automation_log. Proper PKs/FKs/indexes/timestamps/tenant isolation/migrations.

## API

`/api/v1/` covering auth, business, goals, plans/tasks, agents, agent-runs, execution-events, tools, approvals, leads, campaigns, customers, analytics, revenue, expenses, feedback, decisions. Typed schemas, validated.

## Security

Secure auth, authorization, tenant isolation, env vars, secret protection, Gemini key via Secret Manager, input validation, SQL/XSS protection, rate limiting, audit logs, agent & tool permission boundaries, human approvals. No API keys in frontend.

## AI Safety

Explicit agent permissions. `Agent → Requested Action → Permission Check → Approval Check → Execute / Reject`. No chain-of-thought exposed. Structured decision rationale stored only.

## Gemini

Genuinely integrated for goal interpretation, strategy generation, task decomposition, agent routing, market/lead analysis, campaign generation, analytics interpretation, decision recommendations, business summaries. Structured outputs, rate-limit/timeout/failure/retry handling, logging without secrets, fallback behavior.

## Google Cloud

At least one GCP product genuinely used. Preferred: Cloud Run for production; Cloud SQL, Secret Manager, Cloud Logging/Monitoring as appropriate. Documented: product, why, architecture, config, deployment, monitoring, cost.

## Business Model

Hypotheses: Starter ₹499/mo, Growth ₹1,499/mo, Pro ₹4,999/mo. Revenue: subscriptions, usage-based AI ops, premium automation, managed services. Model includes: acquisition, retention, CAC, LTV, gross margin, AI/cloud/marketing cost, break-even, 90-day launch plan.

## Real Customer Strategy

Design for real usage by local service businesses, agencies, tuition/training, fitness, retailers, freelancers, small e-commerce, small professional services. Do NOT invent customers.

## Hackathon Evidence

Built-in evidence collection for Business (customers, activity, revenue, transactions, expenses, P&L, feedback), AI (Gemini usage, agent runs, tool calls, decisions, approvals, production logs, API usage, automation rate), Impact (time/cost saved, leads, conversion, revenue impact, productivity, jobs enabled). Never fabricated.

## Implementation Phases

PHASE 0 Project Brain → PHASE 1–15 Documentation → PHASE 16–24 Application implementation.

## Definition of Done

Code + integration + DB + API + UI + validation + error handling + tests + manual verification + no regressions + documentation updated.

## Status

**Current Phase: DOCUMENTATION complete → next: PHASE 1 Project Foundation. No existing application code present; project initialized from zero.**
