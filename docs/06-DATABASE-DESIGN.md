# 06 — Database Design

**Product:** VenturePilot AI
**Status:** Approved for implementation

---

## 1. Principles

- PostgreSQL 16.
- Row-level tenant isolation: `business_id` FK on every tenant table; queries always filtered.
- Append-only events: `execution_events`, `analytics_events`, `audit_log`.
- Migrations: Alembic, versioned, reproducible; run on startup (prod via migration job; local via `alembic upgrade head`).
- Conventions: snake_case, UUID v7 PKs (`uuid_generate_v7()`), `created_at`/`updated_at` UTC `timestamptz`, `bigint` for monetary values (smallest unit).

## 2. Entity Relationship Diagram (textual)

```
users --< user_businesses >-- businesses (1..N)
businesses --< business_goals --< goal_plans --< plan_tasks
businesses --< agents (registry, seeded)
businesses --< agent_runs --< agent_actions
businesses --< tool_calls (append-only)
businesses --< execution_events (append-only feed)
businesses --< leads --< lead_scores
businesses --< campaigns --< campaign_leads
businesses --< customers
businesses --< transactions
businesses --< expenses
businesses --< messages
businesses --< decisions
businesses --< approvals
businesses --< analytics_events (append-only)
businesses --< feedback
businesses --< audit_log (append-only)
businesses --< ai_automation_log
```

## 3. Table Definitions

### users
```
id              UUID PK (v7)
email           TEXT UNIQUE NOT NULL
email_verified  BOOLEAN DEFAULT false
hashed_pw       TEXT NOT NULL
full_name       TEXT
created_at      TIMESTAMPTZ DEFAULT now()
updated_at      TIMESTAMPTZ DEFAULT now()
```

### businesses
```
id              UUID PK (v7)
name            TEXT NOT NULL
industry        TEXT
description     TEXT
website         TEXT
currency        CHAR(3) DEFAULT 'INR'
demo_mode       BOOLEAN DEFAULT false
ai_automation_rate NUMERIC(5,4) DEFAULT 0
created_at      TIMESTAMPTZ DEFAULT now()
updated_at      TIMESTAMPTZ DEFAULT now()
```

### user_businesses (membership)
```
user_id     UUID FK users
business_id UUID FK businesses
role        TEXT CHECK (role IN ('owner','admin','member')) DEFAULT 'owner'
created_at  TIMESTAMPTZ DEFAULT now()
PK (user_id, business_id)
UNIQUE (business_id, user_id)
```

### business_goals
```
id            UUID PK
business_id   UUID FK businesses         -- indexed
title         TEXT
target_value  NUMERIC(12,2)
target_metric TEXT                       -- e.g. "customers"
timeframe     TEXT                       -- e.g. "month" / "2026-08"
status        TEXT CHECK IN ('active','achieved','failed','archived') DEFAULT 'active'
strategy      TEXT                       -- AI-generated strategy text
created_by    UUID FK users
created_at    TIMESTAMPTZ DEFAULT now()
updated_at    TIMESTAMPTZ DEFAULT now()
INDEX (business_id, status)
```

### goal_plans
```
id            UUID PK
goal_id       UUID FK business_goals
strategy      JSONB
tasks_json    JSONB                       -- snapshot for replay
status        TEXT CHECK IN ('draft','active','completed','failed')
created_at    TIMESTAMPTZ DEFAULT now()
INDEX (goal_id)
```

### plan_tasks
```
id            UUID PK
plan_id       UUID FK goal_plans
agent_id      TEXT
title         TEXT
description   TEXT
priority      SMALLINT DEFAULT 3
status        TEXT CHECK IN ('pending','running','completed','failed','blocked','requires_approval')
input_json    JSONB
output_json   JSONB
error         TEXT
approval_id   UUID FK approvals NULLABLE
created_at    TIMESTAMPTZ DEFAULT now()
started_at    TIMESTAMPTZ NULLABLE
completed_at  TIMESTAMPTZ NULLABLE
INDEX (plan_id, status)
```

### agents (registry; seeded via migration)
```
id            TEXT PK            -- e.g. "research", "prospecting"
name          TEXT
purpose       TEXT
allowed_tools TEXT[]             -- tool ids
permission_scope TEXT           -- e.g. "read-write:leads"
status        TEXT DEFAULT 'active'
```

### agent_runs
```
id            UUID PK
business_id   UUID FK businesses
goal_id       UUID FK business_goals NULLABLE
agent_id      TEXT FK agents
plan_task_id  UUID FK plan_tasks NULLABLE
status        TEXT CHECK IN ('queued','running','completed','failed')
input_json    JSONB
output_json   JSONB
started_at    TIMESTAMPTZ
completed_at  TIMESTAMPTZ
error         TEXT
prompt_tokens BIGINT
total_tokens  BIGINT
model         TEXT
created_at    TIMESTAMPTZ DEFAULT now()
INDEX (business_id, agent_id)
INDEX (goal_id)
```

### agent_actions
```
id            UUID PK
agent_run_id  UUID FK agent_runs
task_id       UUID FK plan_tasks NULLABLE
tool_name     TEXT
input_json    JSONB
output_json   JSONB
error         TEXT
approval_required BOOLEAN
approval_id   UUID FK approvals NULLABLE
simulated     BOOLEAN DEFAULT false
created_at    TIMESTAMPTZ DEFAULT now()
INDEX (agent_run_id)
INDEX (task_id)
```

### tool_calls (append-only, auditable)
```
id            UUID PK
business_id   UUID FK businesses
agent_run_id  UUID FK agent_runs NULLABLE
task_id       UUID FK plan_tasks NULLABLE
tool_name     TEXT
permission_required TEXT
approved      BOOLEAN DEFAULT false
input_json    JSONB
output_json   JSONB
error         TEXT
prompt_tokens BIGINT
total_tokens  BIGINT
model         TEXT
simulated     BOOLEAN DEFAULT false
created_at    TIMESTAMPTZ DEFAULT now()
INDEX (business_id, agent_run_id)
INDEX (task_id)
```

### execution_events (append-only feed)
```
id            UUID PK
business_id   UUID FK businesses
goal_id       UUID FK business_goals NULLABLE
plan_id       UUID FK goal_plans NULLABLE
task_id       UUID FK plan_tasks NULLABLE
agent_id      TEXT NULLABLE
agent_run_id  UUID FK agent_runs NULLABLE
approval_id   UUID FK approvals NULLABLE
type          TEXT NOT NULL              -- event type
actor         TEXT                        -- 'system','ai','human'
status        TEXT                        -- 'ok','error'
detail        JSONB                       -- structured payload
simulated     BOOLEAN DEFAULT false
request_id    TEXT
created_at    TIMESTAMPTZ DEFAULT now()
INDEX (business_id, created_at DESC)
INDEX (type)
```

### approvals
```
id            UUID PK
business_id   UUID FK businesses
agent_id      TEXT NULLABLE
goal_id       UUID FK business_goals NULLABLE
task_id       UUID FK plan_tasks NULLABLE
action        TEXT NOT NULL               -- human-readable action
reason        TEXT
ai_recommendation TEXT
expected_impact TEXT
risk_level    TEXT CHECK IN ('low','medium','high','critical')
status        TEXT CHECK IN ('pending','approved','rejected') DEFAULT 'pending'
requested_by  TEXT DEFAULT 'ai'
requested_at  TIMESTAMPTZ DEFAULT now()
reviewed_by   UUID FK users NULLABLE
reviewed_at   TIMESTAMPTZ NULLABLE
review_note   TEXT NULLABLE
INDEX (business_id, status)
```

### decisions
```
id            UUID PK
business_id   UUID FK businesses
goal_id       UUID FK business_goals NULLABLE
agent_id      TEXT NULLABLE
rationale     TEXT
action_type   TEXT
requires_approval BOOLEAN
approval_id   UUID FK approvals NULLABLE
applied       BOOLEAN DEFAULT false
created_at    TIMESTAMPTZ DEFAULT now()
INDEX (business_id, created_at DESC)
```

### leads
```
id            UUID PK
business_id   UUID FK businesses
source        TEXT
name          TEXT
company       TEXT
email         TEXT
phone         TEXT
segment       TEXT
status        TEXT CHECK IN ('new','contacted','qualified','disqualified') DEFAULT 'new'
created_at    TIMESTAMPTZ DEFAULT now()
updated_at    TIMESTAMPTZ DEFAULT now()
INDEX (business_id, status)
```

### lead_scores
```
id            UUID PK
lead_id       UUID FK leads
score         SMALLINT CHECK (score BETWEEN 0 AND 100)
rationale     TEXT
scored_by     TEXT DEFAULT 'ai'
created_at    TIMESTAMPTZ DEFAULT now()
INDEX (lead_id, created_at DESC)
```

### campaigns
```
id            UUID PK
business_id   UUID FK businesses
name          TEXT
channel       TEXT            -- e.g. "email","sms","demo"
status        TEXT CHECK IN ('draft','running','paused','completed') DEFAULT 'draft'
budget_cents  BIGINT
spend_cents   BIGINT DEFAULT 0
target_metric TEXT
target_value  NUMERIC(12,2)
strategy_json JSONB
created_at    TIMESTAMPTZ DEFAULT now()
updated_at    TIMESTAMPTZ DEFAULT now()
INDEX (business_id, status)
```

### campaign_leads (junction)
```
campaign_id   UUID FK campaigns
lead_id       UUID FK leads
converted     BOOLEAN DEFAULT false
converted_at  TIMESTAMPTZ
response      TEXT
PK (campaign_id, lead_id)
```

### customers
```
id            UUID PK
business_id   UUID FK businesses
lead_id       UUID FK leads NULLABLE
name          TEXT
email         TEXT
plan_value_cents BIGINT
currency      CHAR(3)
status        TEXT CHECK IN ('active','churned','suspended') DEFAULT 'active'
created_at    TIMESTAMPTZ DEFAULT now()
updated_at    TIMESTAMPTZ DEFAULT now()
INDEX (business_id, status)
```

### transactions
```
id            UUID PK
business_id   UUID FK businesses
customer_id   UUID FK customers NULLABLE
amount_cents  BIGINT
currency      CHAR(3) DEFAULT 'INR'
type          TEXT CHECK IN ('revenue','refund','charge') DEFAULT 'revenue'
source        TEXT            -- "campaign","manual","subscription"
recorded_at   TIMESTAMPTZ DEFAULT now()
INDEX (business_id, recorded_at DESC)
```

### expenses
```
id            UUID PK
business_id   UUID FK businesses
campaign_id   UUID FK campaigns NULLABLE
category      TEXT            -- "ad_spend","tool","service","other"
amount_cents  BIGINT
currency      CHAR(3) DEFAULT 'INR'
description   TEXT
spent_at      TIMESTAMPTZ DEFAULT now()
INDEX (business_id, spent_at DESC)
```

### messages
```
id            UUID PK
business_id   UUID FK businesses
campaign_id   UUID FK campaigns NULLABLE
lead_id       UUID FK leads NULLABLE
direction     TEXT CHECK IN ('outbound','inbound')
channel       TEXT
content       TEXT
status        TEXT CHECK IN ('sent','delivered','failed','draft')
simulated     BOOLEAN DEFAULT false
sent_at       TIMESTAMPTZ
created_at    TIMESTAMPTZ DEFAULT now()
INDEX (business_id, sent_at DESC)
```

### analytics_events (append-only)
```
id            UUID PK
business_id   UUID FK businesses
event_type    TEXT            -- e.g. "metric_computed","goal_progress"
metric_key    TEXT NULLABLE
value_json    JSONB
recorded_at   TIMESTAMPTZ DEFAULT now()
INDEX (business_id, metric_key)
INDEX (business_id, recorded_at DESC)
```

### feedback
```
id            UUID PK
business_id   UUID FK businesses
goal_id       UUID FK business_goals NULLABLE
rating        SMALLINT CHECK (rating BETWEEN 1 AND 5)
comment       TEXT
created_at    TIMESTAMPTZ DEFAULT now()
```

### audit_log (append-only, security-relevant)
```
id            UUID PK
business_id   UUID FK businesses NULLABLE
user_id       UUID FK users NULLABLE
action        TEXT NOT NULL              -- e.g. "approval.granted","auth.login"
actor_type    TEXT CHECK IN ('user','ai','system')
detail        JSONB
ip            INET NULLABLE
request_id    TEXT NULLABLE
created_at    TIMESTAMPTZ DEFAULT now()
INDEX (business_id, created_at DESC)
```

### ai_automation_log
```
id            UUID PK
business_id   UUID FK businesses
computed_at   TIMESTAMPTZ
eligible_actions BIGINT
ai_completed_actions BIGINT
rate          NUMERIC(5,4)
detail        JSONB
created_at    TIMESTAMPTZ DEFAULT now()
INDEX (business_id, computed_at DESC)
```

## 4. Indexes Summary

- All tenant tables: `(business_id, ...)` leading.
- Timeline tables: `(created_at DESC)`.
- Workflow tables: `(status)`.
- `execution_events`: `(business_id, created_at DESC)`, `(type)`.
- Unique FK on junction tables.

## 5. Seed Data

`agents` table seeded via migration with the 9 agents (Research, Prospecting, Sales Intelligence, Marketing, Outreach, Customer Success, Finance, Analytics, AI CEO).

## 6. UUID Strategy

- `uuid-ossp` extension (`uuid_generate_v7()`).
- v7 for time-ordered IDs → better index locality.

## 7. Monetary Storage

All money in `bigint` smallest unit (e.g., INR paise). `currency` CHAR(3). No floating point.

## 8. Migration Strategy

- `alembic/` with `env.py` reading `DATABASE_URL`.
- Initial migration auto-generated from models.
- CI: `alembic upgrade head --sql` dry-run validates.
- Production: migration job in Cloud Run release (run before new revision traffic).
