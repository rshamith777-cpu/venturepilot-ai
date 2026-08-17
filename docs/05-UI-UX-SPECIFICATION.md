# 05 — UI/UX Specification

**Product:** VenturePilot AI
**Status:** Approved for implementation

---

## 1. Design Philosophy

VenturePilot must look like a serious AI business operating system, not a chatbot wrapper or gaming UI.

Design language:
- AI workforce -> represented as a coordinated crew panel, not chat bubbles.
- Business operations -> real task/timeline metaphors (cards, queues, status lanes).
- Intelligence -> clean data visualization, decision callouts.
- Trust -> approvals, audit trail, explicit permission indicators.

Constraints:
- Minimal glassmorphism; subtle surface elevation.
- Professional typography (Inter / system sans).
- Subtle motion (Framer Motion) for state transitions only.
- Fully responsive; WCAG AA accessible.

## 2. Color & Token System

| Token | Value | Use |
|-------|-------|-----|
| --vp-bg | #0F1217 | Page background |
| --vp-surface | #161B26 | Cards, panels |
| --vp-surface-2 | #1E2433 | Nested surfaces |
| --vp-border | #2A3243 | Borders/dividers |
| --vp-accent | #3B82F6 (blue) | Primary actions, AI highlights |
| --vp-accent-2 | #8B5CF6 (violet) | AI CEO emphasis |
| --vp-success | #22C581 | Completed/success |
| --vp-warning | #FACC15 | Pending/approval |
| --vp-danger | #F87171 | Errors/blockers |
| --vp-text | #E5E7EB | Primary text |
| --vp-text-2 | #9CA3AF | Secondary text |
| --vp-code | #1E293B | Code blocks |

Theme: dark default with light toggle (system-preferred).

## 3. Component Library (shared primitives)

- Surface — elevated card with border.
- SegmentedControl / Tabs — primary navigation.
- StatusBadge — enum-based: planned, running, completed, failed, pending_approval.
- ProgressBar — goal completion + progress rings.
- DataTable — sortable, paginated, accessible.
- EventFeed — vertical timeline (Execution Logs + live feed).
- MetricCard — KPI with trend.
- ActionPanel — approval buttons with reasoning.
- AgentCard — crew member status, last run, permission scope tag.

## 4. Page Specifications

### 4.1 Landing Page (/)
- Hero: tagline + "Get started free" CTA -> /register.
- Sections: Problem, How-it-works (goal->CEO->agents->results), AI Workforce, preview of Command Center, CTA.
- Marketing only.

### 4.2 Registration / Login (/register, /login)
- Email, password (+ name on register).
- Forgot password link.
- OAuth Google stubbed.
- Inline validation; link between pages.

### 4.3 Business Onboarding (/onboard/business)
- Form: Business name, industry (select), description, website, demo mode toggle.
- POST -> /api/v1/business; store business_id; redirect /dashboard.
- One business per user in MVP.

### 4.4 Dashboard (/dashboard)
Top metrics: Revenue, Leads, Customers, Conversion, AI Automation Rate.
Goal card (progress + ETA) + "Create Goal" button.
Recent activity feed snippet + link to Execution Logs.
Left nav: Goals, AI Workforce, Leads, Campaigns, Customers, Execution Logs, Approval Center, Analytics, Revenue, Settings, AI CEO Command Center.

### 4.5 AI CEO Command Center (/ceo)
The flagship screen — populated only from backend state.

Layout:
- Left (2/3):
  - Current Goal banner (target + progress).
  - Strategy box (from goal_plans).
  - Decision callout (latest decisions row): rationale + suggested action; if requires_approval & pending -> [Approve] [Reject] [Review] bound to API.
  - Active Tasks list (cards from plan_tasks): agent, status, last event.
- Right (1/3):
  - Agent Status crew panel (agents + last run + active runs).
  - Business Metrics mini-cards.
  - Pending Approvals list (count + quick action).
- Bottom: Live Execution Feed (SSE) — real-time events.

### 4.6 Goals (/goals)
Table + "New Goal" modal. Row: title, target, status, progress bar, created, [Execute].
Detail (/goals/[id]): plan, tasks, feed, metrics, decisions.

### 4.7 AI Workforce (/agents, /agents/[id])
Grid of agent cards: identity, purpose, permission scope tag, status, last run.
Detail: runs history table + recent actions + stats.

### 4.8 Leads (/leads)
Table: lead_id, name, company, segment, score, status, source. Filter by segment/score/status.

### 4.9 Campaigns (/campaigns)
List: name, type, status, budget, spend, leads, conversions, ROI. Detail: timeline.

### 4.10 Customers (/customers)
Table: customer, plan value, LTV, last interaction, churn risk.

### 4.11 Execution Logs (/logs)
Filterable, paginated timeline: timestamp, type, agent/task, actor, status, simulated flag. Export CSV.

### 4.12 Approval Center (/approvals)
Tabs: Pending / Approved / Rejected.
Card: action, agent, reason, expected impact, risk, AI recommendation, [Approve] [Reject] [Review notes].

### 4.13 Analytics (/analytics)
Recharts: goal progress over time, conversion funnel, channel performance, revenue trend, lead score distribution.

### 4.14 Revenue/Business Metrics (/revenue)
P&L: revenue, expenses, profit, margin; CAC, LTV; marketing spend; AI automation rate.

### 4.15 Settings (/settings)
Business profile edit, team (stub), API keys (masked), Billing (pricing page), Demo mode toggle, Delete business.

## 5. Interactions & States

- Loading: skeleton screens + spinner for live feed.
- Empty states: friendly copy + CTA.
- Errors: inline toast + banner with request_id.
- Approval flow: buttons disable during API call; revert on failure.

## 6. Responsive

- Desktop: full layout.
- Tablet: collapsed side nav (icons), 2-column metrics.
- Mobile: single column.

## 7. Accessibility

- Semantic HTML landmarks.
- Focus-visible outlines.
- Color not sole signal (status badges include text).
- ARIA labels on icons.
- Keyboard navigable tables/approval actions.

## 8. Navigation Model

Persistent left sidebar (authed):
```
[dashboard] [ceo] [goals] [agents] [leads] [campaigns]
[customers] [logs] [approvals] [analytics] [revenue] [settings]
```
Top bar: user avatar menu (profile, settings, logout).

## 9. Demo Mode Visual Treatment

When business.demo_mode = true:
- Badges: "Demo mode" on relevant pages.
- Simulated events in feed have a dotted-left-border + "Simulated" label + muted tone.
- Metrics cards show "Simulated data" watermark.
- Messaging: outcomes illustrative only.
