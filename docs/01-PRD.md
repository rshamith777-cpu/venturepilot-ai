# 01 — Product Requirements Document (PRD)

**Product:** VenturePilot AI
**Tagline:** The AI Workforce for Small Businesses
**Primary hackathon category:** Small Business Services
**Secondary impact:** Entrepreneurship & Job Creation
**Status:** Approved for implementation

---

## 1. Problem

Small businesses and solo founders run their operations with thin resources. They cannot afford:

- marketing teams
- sales teams
- market researchers
- analysts
- customer success teams
- finance analysts
- operations managers
- technical staff

Today's closest automated option is a chatbot that *advises*. Advice is not *action*. The owner still has to plan, prioritize, execute, measure, and decide repeatedly.

## 2. Target Users

| Segment | Characteristics |
|---------|-----------------|
| Solo founders / solopreneurs | One-person businesses needing full-cycle execution. |
| Local service businesses | Fitness studios, tutors, repair shops, salons. |
| Small agencies | 2–10 staff; need automation to service more clients. |
| Small e-commerce | Shopify/Social sellers needing campaign automation. |
| Small professional services | Consultants, accountants, lawyers (compliance gating needed; future). |

## 3. Personas

### Persona A — Maya, Solo Fitness Studio Owner
- Runs "CoreFit Studio", 1 location, 3 part-time trainers.
- Handles her own marketing and sales because she can't afford a team.
- Goal: "Get me 20 new paying customers this month."
- Pain: social posts + Facebook ads manually, tracks responses in spreadsheets, can't keep up with follow-ups, can't measure ROI reliably.

### Persona B — Arjun, SaaS Micro-founder
- Builds a SaaS product alone (MVP stage).
- Handles growth experiments himself.
- Goal: "Generate 50 qualified leads this quarter to validate pricing."
- Pain: juggling product, support, growth; no time to research channels or score leads.

### Persona C — Priya, Local Tuition Business Owner
- Runs 2 tuition centers, 5 teachers.
- Needs steady student inflow.
- Goal: "Acquire 15 new students across centers this month with CAC < ₹800."
- Pain: leads from scattered sources; can't track which source converts.

## 4. User Pain Points

1. Fragmented tools: CRM, marketing tool, spreadsheet, and bank statements live separately.
2. Manual, interrupt-driven workflows (no continuous automation).
3. No persistent memory: re-explaining goals/tasks every restart.
4. No closed-loop measurement: campaigns launch but outcomes aren't analyzed.
5. No autonomous next-action logic: decisions always fall on the owner.
6. No approval safety: risky actions are either impossible (too manual) or ungated (too dangerous).

## 5. Product Vision

> VenturePilot is an AI operating system for small businesses. A user gives it a measurable goal; an AI CEO interprets it, builds a strategy, delegates work to specialized AI agents, executes permitted tools, measures results, decides the next action, and escalates sensitive steps to a human — continuously.

## 6. Product Goals

| # | Goal | Success Metric |
|---|------|----------------|
| G1 | Enable an owner to execute a measurable goal with AI doing the operational work. | End-to-end loop completes without manual task execution by owner. |
| G2 | Maintain auditability of every AI action. | 100% of agent/tool actions have a recorded execution event. |
| G3 | Require human approval for sensitive actions. | 0 sensitive actions execute without prior approval. |
| G4 | Provide a meaningful automation metric. | AI Automation Rate computed and displayed >= 0%. |
| G5 | Deliver real business outcomes from a real demo business. | At least 1 business goal executed end-to-end with measurable results. |

## 7. Non-Goals

- Building a generic AI chatbot / Q&A assistant.
- Building a passive analytics dashboard only.
- Replacing accountants, lawyers, or regulated financial advisors.
- Sending real external customer communications without approval.
- Processing real payments or charging real money in the MVP.
- Becoming a fully autonomous business that never escalates to humans.

## 8. Core User Journeys

### Journey 1 — End-to-end goal execution (primary)

```
1. Register → 2. Create Business → 3. Define Goal
→ 4. AI CEO analyzes the goal → 5. AI CEO generates plan/strategy
→ 6. AI CEO delegates tasks → 7. Agents execute permitted actions
→ 8. Tool calls are recorded → 9. Results are stored
→ 10. Analytics agent evaluates → 11. AI CEO creates next recommendation
→ 12. Human approves if necessary → 13. Authorized action executes
→ 14. Business metrics update → 15. Complete execution history visible
```

### Journey 2 — Approval workflow

```
1. Agent proposes sensitive action → 2. System requests approval
→ 3. Approval appears in Approval Center → 4. Human reviews
→ 5. Human approves/rejects → 6. Authorized action executes
→ 7. Execution event logged
```

### Journey 3 — Business memory review

```
1. Owner visits Command Center → 2. Views past decisions
→ 3. Views campaign results → 4. Views business metrics
→ 5. References history to refine new goal
```

## 9. User Stories

| ID | As a… | I want to… | So that… |
|----|-------|------------|----------|
| US-01 | Owner | Register an account | I can use the product. |
| US-02 | Owner | Create and configure a business profile | VenturePilot understands my context. |
| US-03 | Owner | State a measurable business goal | VenturePilot knows what success looks like. |
| US-04 | Owner | See an AI-generated plan | I can review and trust the approach. |
| US-05 | Owner | Watch agents execute tasks | I see real work happening, not just text. |
| US-06 | Owner | Review a live execution feed | I get transparency into AI actions. |
| US-07 | Owner | Approve or reject sensitive actions | I retain control of high-impact decisions. |
| US-08 | Owner | See business metrics update | I can tell whether my goal is being met. |
| US-09 | Owner | See AI recommendations for the next action | I know what to do next without analysis paralysis. |
| US-10 | Owner | Reuse business memory | I don't have to re-explain everything. |
| US-11 | Admin | View audit logs | Operations are traceable and secure. |

## 10. Functional Requirements

| ID | Requirement |
|----|-------------|
| FR-1 | User registration/login with email + password (JWT session). |
| FR-2 | Create a business entity with profile fields (name, industry, description, website). |
| FR-3 | Define a business goal with a measurable target (e.g., "20 qualified customers this month"). |
| FR-4 | AI CEO interprets the goal and produces a structured plan (strategy + tasks). |
| FR-5 | Tasks are assigned to a registered specialized agent. |
| FR-6 | Agents execute via a controlled tool layer; every tool call is logged with full context. |
| FR-7 | Execution events are persisted and exposed as a timeline. |
| FR-8 | Analytics agent evaluates results and produces metrics. |
| FR-9 | AI CEO produces a next-action decision with a rationale. |
| FR-10 | Sensitive actions require human approval via Approval Center. |
| FR-11 | Command Center displays real-time state of the goal, plan, agents, approvals, metrics, and recommendations. |
| FR-12 | Leads, campaigns, customers, and revenue are tracked with structured records. |
| FR-13 | System supports `demo_mode` so simulated actions are clearly labeled and never misrepresented as real external activity. |

## 11. Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NFR-1 | Multi-tenant: every user record is isolated to its business. |
| NFR-2 | API responses P95 < 500ms for non-AI calls. |
| NFR-3 | AI call retries with exponential backoff; graceful degradation on failure. |
| NFR-4 | Execution events retained and queryable (90 days). |
| NFR-5 | Structured JSON logging with request ID, goal/agent/run IDs, latency, model, tokens. |
| NFR-6 | Secrets never logged; no API keys in frontend bundle. |
| NFR-7 | Mobile-responsive UI. |
| NFR-8 | Accessibility: WCAG AA minimum for core flows. |

## 12. AI Requirements

| ID | Requirement |
|----|-------------|
| AI-1 | Gemini is used for goal interpretation, strategy planning, task decomposition, agent routing, analytics summarization, and decision recommendations. |
| AI-2 | Structured outputs validated against JSON schemas; invalid output triggers retry/fallback. |
| AI-3 | Chain-of-thought is never exposed to the user; only concise rationales stored. |
| AI-4 | Each agent has an explicit permission scope; tools gate on these permissions. |
| AI-5 | Approval required before any sensitive/external action. |
| AI-6 | Token and cost attribution per agent action where feasible. |

## 13. Business Requirements

| ID | Requirement |
|----|------------|
| BR-1 | Pricing tiers defined (Starter / Growth / Pro) as business-model hypotheses. |
| BR-2 | Product supports subscription + usage-based AI operations. |
| BR-3 | Product designed for real customers (not fake results). |
| BR-4 | Cost tracking for AI + cloud to enable unit economics. |
| BR-5 | Evidence collection built in for hackathon proof (real logs, not fabricated). |

## 14. Success Metrics

| Metric | Definition |
|--------|------------|
| End-to-end loop success | % of goals that complete a full PLAN→EXECUTE→MEASURE→DECIDE cycle. |
| AI Automation Rate | eligible operational actions completed by AI / total eligible actions. |
| Time-to-first-value | minutes from goal creation to first agent task completion. |
| Audit completeness | % of agent/tool actions with a recorded event (target 100%). |
| Approval correctness | % of sensitive actions correctly gated (target 100%). |
| Customer outcome | Demo business goal achieved within target window. |

## 15. MVP Scope

The MVP delivers **one complete business loop** for a goal, fully auditable:

- Auth (register/login)
- Business onboarding
- Goal creation + AI interpretation/planning
- Agent delegation + tool execution
- Execution event timeline
- Analytics evaluation
- AI decision + approval workflow
- Command Center dashboard
- Leads/Campaigns/Customers/Revenue screens
- Demo mode for simulations
- Tests covering the E2E loop

## 16. Future Scope

- Real third-party integrations (email, SMS, social, payment, CRM).
- Multi-channel campaign execution.
- Billing/subscription enforcement (Stripe).
- Multi-model AI (Gemini + others, fallback routing).
- Team/collaborator permissions.
- Marketplace for agents/tools.

## 17. Risks

| Risk | Mitigation |
|------|-----------|
| Gemini unavailable/rate-limited | Timeout + retry + fallback deterministic plan |
| Fake-looking demo undermines credibility | Strict `demo_mode` labeling; real event logging only |
| Scope creep | Single-loop-first principle; cut later phases if needed |
| Sensitive action escaping approval | Permission + approval gate on all sensitive tools (tested) |
| Cross-tenant data access | FK constraints + per-query `business_id` filtering (tested) |

## 18. Assumptions

- Founder provides Gemini API key via environment/Secret Manager at runtime.
- Postgres available (local Docker or Cloud SQL).
- Early validation uses internal demo businesses (clearly labeled).

## 19. Acceptance Criteria

| # | Criterion |
|----|-----------|
| AC-1 | A user can register, create a business, and define a measurable goal. |
| AC-2 | The AI CEO produces a structured plan from the goal. |
| AC-3 | The plan decomposes into at least 2 agent tasks executed via tools. |
| AC-4 | Each tool call produces an execution event in the timeline. |
| AC-5 | The Analytics Agent updates at least one business metric. |
| AC-6 | The AI CEO renders a decision with an approval option. |
| AC-7 | A sensitive action is blocked from executing without approval. |
| AC-8 | The Command Center displays all of the above in real state. |
| AC-9 | Demo/simulated actions are labeled as such in the UI and logs. |
| AC-10 | E2E test automates the full loop: register → business → goal → plan → execute → metrics → decision → approval → next action. |
