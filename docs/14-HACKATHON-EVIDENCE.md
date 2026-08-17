# 14 — Hackathon Evidence Plan

**Product:** VenturePilot AI
**Status:** Approved for implementation

---

The hackathon rewards **real** evidence. This plan declares what evidence VenturePilot will collect **from the live product**, how, and where it is surfaced. Nothing is fabricated.

## 1. Evidence Inventory by Judging Criterion

### Business Viability

| Evidence | Source | How it is real |
|----------|--------|----------------|
| Registered business user | `users` table (email, created_at) | Genuine account creation via UI/API |
| Business profile | `businesses` table | Real onboarding form submission |
| Pricing page | `/pricing` Next.js page | Real UI, mocked payment (no charge) |
| Waitlist / trial signups | captured event/log (demo) | Opt-in form -> DB row |
| Customer feedback | `feedback` table (rating + comment from judge/demo user) | Real submission |

### AI-Native Operations

| Evidence | Source | How it is real |
|----------|--------|----------------|
| Goal interpretation | `decisions` + `goal_plans` (Gemini-produced plan text persisted verbatim) | Real Gemini call |
| Agent execution | `agent_runs` + `tool_calls` (real rows with model + token counts) | Real agent runs |
| Tool execution | `tool_calls` (each call has input_json/output_json + timestamps) | Real tool calls |
| Decision with rationale | `decisions.rationale` (AI-produced text, stored, displayed) | Real decision |
| Approval workflow | `approvals` (real approve/reject from judge via UI) | Human-in-loop |
| Live execution feed | `execution_events` (append-only events from real actions) | Real events |
| Automation rate | `ai_automation_log` (computed from real counters) | Real metric |

### Impact

| Evidence | Source | How it is real |
|----------|--------|----------------|
| Leads generated | `leads` table (real DB rows created by Prospecting agent) | Real rows |
| Campaigns created | `campaigns` table (strategy + budget from Marketing agent) | Real rows |
| Conversion tracked | `campaign_leads`, `customers`, `transactions` (funnel from real rows) | Real funnel |
| Cost-per-lead | `expenses` vs `leads` (real rows) | Real CPA |
| Time saved | `agent_runs` duration, `human_interventions` count | Real durations |
| Revenue impact | `transactions` (demo revenue from conversions) | Real rows (demo-flagged) |
| Jobs enabled | narrative + team-member metric | Documented in submission |

## 2. Google Cloud Production Evidence

| Artifact | Where captured |
|----------|----------------|
| Cloud Run deployment | `gcloud run services describe` -> revision tag, image hash |
| Cloud SQL connection | `gcloud sql instances describe` |
| Structured logs | Cloud Logging saved query: `resource.type=cloud_run_revision` filtered to demo run |
| Metrics dashboard | Cloud Monitoring dashboard JSON + PNG snapshot |
| Secret Manager usage | secrets present, SA `secretAccessor` bound |
| Container image | Artifact Registry repository + image digest |
| Deployment logs | `gcloud builds list` + `cloudbuild.yaml` |

Capture script: `scripts/evidence-gcloud.sh` writes `evidence/gcp-*.{md,json}`.

## 3. Gemini Usage Evidence

- `gemini_api_calls` counter per request (from response `usage_metadata`).
- `prompt_tokens` / `total_tokens` persisted in `agent_runs` / `tool_calls`.
- Model string stored (e.g., `gemini-2.5-flash`).
- Logs record model, tokens, latency — never the prompt text containing secrets.
- `scripts/evidence-gemini.sh` queries logs + counters.

## 4. E2E Loop Evidence (the centerpiece)

For the demo business "CoreFit Studio" (`demo_mode=true`):

1. Judge/user creates goal -> `goal_created`.
2. AI CEO produces plan -> `plan_created` + >=2 `task_created`.
3. Agents run -> `agent_started/completed` + `tool_called/completed`.
4. Analytics -> `analytics_events`/`metric_updated`.
5. AI CEO decision -> `decision_created`.
6. Approval step -> `approval_requested/approved/rejected`.
7. Next-action task -> continues cycle.

Evidence = screenshots + exported DB row snapshots + `evidence/loop-evidence.json` + Playwright trace (`evidence/e2e-trace.zip`).

## 5. Artifact Checklist (delivered)

| File/Folder | Contents |
|-------------|----------|
| `evidence/loop-evidence.json` | full event sequence of demo cycle |
| `evidence/db-snapshots/` | psql exports of key rows |
| `evidence/e2e-trace.zip` | Playwright trace + video |
| `evidence/gcp-deployment.log` | gcloud describe outputs |
| `evidence/gcp-monitoring.png` | Cloud Monitoring dashboard |
| `evidence/gcp-logs-query.json` | saved Cloud Logging query + sample rows |
| `evidence/gemini-usage.json` | token + call counts |
| `evidence/submission-narrative.md` | how the demo business achieves the goal |
| `evidence/3min-demo-script.md` | walkthrough narration |

## 6. Demo Mode Transparency

Any evidence from a `demo_mode=true` business is explicitly marked:
- Every event/row has `simulated=true`.
- UI badges "Demo mode" on relevant pages.
- Simulated events in feed have a "Simulated" label + muted tone.
- Narrative explains which parts are illustrative.

When real customers use the product, the same pipeline records real data.

## 7. 3-Minute Demo Script (outline)

1. (0:15) Register + create "CoreFit Studio" business (demo mode).
2. (0:30) Set goal: "20 new customers this month." -> AI CEO analyzes + plans.
3. (1:00) Watch live feed: agents -> tools -> events (Research, Prospecting, Marketing).
4. (1:45) Analytics updates metrics; AI CEO recommends next action requiring approval.
5. (2:15) Approve in Approval Center; action executes; metrics tick up.
6. (2:45) Show automation rate, P&L preview, Cloud Run/GCP evidence.
7. (3:00) Close — real loop accomplished.
