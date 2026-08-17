# 13 — Business Model

**Product:** VenturePilot AI
**Status:** Approved for implementation

> Pricing below is an initial **hypothesis**, not validated market fact.

---

## 1. Value Proposition

VenturePilot replaces the need for marketing, sales, research, analytics, finance, and customer-success teams for small businesses by providing an AI workforce that executes measurable goals autonomously — with human approval for sensitive actions — and a full audit trail.

## 2. Target Segments (priority order)

1. Solo founders / solopreneurs — highest time scarcity; willing to pay to avoid hiring.
2. Local service businesses — fitness studios, tutors, repair shops, salons.
3. Small agencies — 2–10 staff; need automation to service more clients.
4. Small e-commerce — Shopify/Social sellers needing campaign automation.
5. Small professional services — consultants, accountants, lawyers (compliance gating; future).

## 3. Personas (see PRD for detail)

- Maya — solo fitness studio owner; goal: "20 new paying members this month."
- Arjun — SaaS micro-founder; goal: "50 qualified leads this quarter."
- Priya — tuition business owner; goal: "15 new students, CAC < ₹800."

## 4. Pricing Hypotheses (INR)

| Plan | Price / month | Target customers | Features |
|------|---------------|------------------|----------|
| Starter | ₹499 | Solopreneurs, local businesses | 1 active goal, 1 business, 50 leads/mo, basic agents, demo mode |
| Growth | ₹1,499 | Growing local businesses | 5 active goals, unlimited leads, full agents, campaign creation, approvals |
| Pro | ₹4,999 | Agencies, multi-location | 20 goals, team roles, advanced analytics, priority, integrations |

**Usage-based add-ons** (future):
- Extra lead over plan: ₹2/lead.
- External outreach message: ₹0.5/message (real send) — distinct from demo.
- Premium AI model (deeper reasoning): +20% on applicable actions.

## 5. Revenue Streams

1. **Subscriptions** (primary) — recurring monthly.
2. **Usage-based AI operations** — per lead/action beyond plan limits.
3. **Premium automation** — managed playbooks, higher-tier agents.
4. **Managed services** (future) — white-glove setup + optimization.

## 6. Unit Economics

| Component | Cost / mo (estimate, Growth plan) |
|-----------|-----------------------------------|
| Cloud Run backend | ~₹300 (negligible at hackathon scale) |
| Cloud SQL (g1-small) | ~₹700 |
| Cloud Build / Artifact Registry | ~₹100 |
| Gemini API (10 goal cycles, ~200K tokens) | ~₹700 |
| Marketing spend (CAC) | see below |
| **Total COGS** | ~₹1,800 |
| **Revenue (Growth)** | ₹1,499 |

At low volume the unit is negative; breakeven requires scale + higher automation rate (lower marginal agent cost).

## 7. Unit-Economics Assumptions

| Metric | Hypothesis |
|--------|------------|
| Gross margin (at scale) | 70% (AI + cloud efficiency) |
| AI cost share of COGS | ~39% today; falling with automation |
| Target AI Automation Rate | >= 80% (lower human/agent intervention) |
| CAC | ~₹900 (targeted ads + referral) |
| Average revenue per user (ARPU) | ₹1,499 (Growth) |
| Net revenue retention | 110% |
| Payback period | ~3 months |
| LTV (12 mo @ 70% margin) | ~₹12,592 |
| LTV / CAC | ~14x |

These are tracked via `transactions`, `expenses`, `analytics_events`, and `ai_automation_log`.

## 8. Growth Strategy (90-day launch plan)

| Week | Objective | Success Metric |
|------|-----------|----------------|
| 1–2 | MVP with demo business loop | End-to-end loop runs |
| 3 | Internal alpha (team) | 5 bug-free cycles |
| 4 | 5 external solopreneurs (waitlist, free trial) | Feedback + retention |
| 5–6 | Public landing + waitlist | 50 signups |
| 7–8 | Beta paid on payment placeholder (Starter/Growth) | 3 paying customers |
| 9–12 | Iterate + case study | 10 paying customers; ~₹15k MRR |

## 9. Channels

- Content marketing (blog: "AI replaces 3 hires for <₹2000/mo").
- Founder Twitter/X + LinkedIn.
- Local SMB communities (Indian startup groups).
- Referral program (10% credit).

## 10. Competition

| Competitor | Strength | VenturePilot advantage |
|------------|----------|------------------------|
| ChatGPT for business | Advice | VenturePilot *executes* + audits; not just advises |
| Make / Zapier | Automation builder | VenturePilot *plans & decides* autonomously; human approves |
| HubSpot / CRM | Sales/marketing | VenturePilot is goal-driven + AI-orchestrated, multi-channel |
| Local agencies | Manual service | VenturePilot is far cheaper at scale; always-on |

## 11. Moats

- **Audit trail + AI safety** — enterprise-ready trust.
- **Goal-driven orchestration** — unique vs. workflow builders.
- **Agent specialization** — Research/Prospecting/Marketing/Outreach/CS/Finance/Analytics/CEO coordination.
- **Demo-mode transparency** — no fake results, builds trust.

## 12. Risks to Business Model

- AI cost at scale — mitigate via usage caps + automation efficiency.
- Customer acquisition cost — mitigate via referral + virality in team plans.
- Regulatory (data/communication) — keep outreach approval-gated + opt-in.
- Trust — transparent audit trail + clear demo-mode labeling.

## 13. Monetization Readiness (MVP status)

- Tiered pricing page (`/pricing`) — implemented, no real payment gateway (clearly labeled hypothesis).
- Metering tables present: `transactions`, `expenses`, `analytics_events`, `ai_automation_log`.
- Real customer validation path documented (waitlist + trial).
- Stripe integration: future (post-MVP) behind feature flag.

## 14. Key Metrics to Track

- MRR, ARPU, churn, NRR.
- CAC, payback period, LTV/CAC.
- AI Automation Rate (governance + cost efficiency).
- Goal-completion success rate.
- Approval rate / human interventions.
