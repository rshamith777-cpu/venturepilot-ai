# 12 — Deployment Plan

**Product:** VenturePilot AI
**Status:** Approved for implementation

---

## 1. Environments

| Env | Purpose | DB | Image tag | Secrets | Auth |
|-----|---------|----|-----------|---------|------|
| local | Dev | Docker Compose Postgres | local build | .env (gitignored) | dev JWT |
| staging | Pre-prod | Cloud SQL (tier-1) | staging | Secret Manager | staging JWT |
| production | Live | Cloud SQL (HA, tier-2) | prod/semver | Secret Manager | prod JWT |

## 2. Prerequisites

- Docker + docker-compose (local).
- gcloud CLI (staging/production deploys) — install via Cloud Shell or locally.
- A GCP project with billing enabled; APIs listed in `09-GOOGLE-CLOUD-SPECIFICATION.md`.

## 3. Local Development

```bash
# one-time
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
# add real (local) GEMINI_API_KEY to backend/.env if you want real AI;
# demo_mode businesses simulate when no key / on failures.

# run
docker compose up --build
```

Services:

| Service | Port |
|---------|------|
| frontend | 3000 |
| backend | 8000 |
| db | 5432 |
| redis | 6379 |

Docs: backend `/api/v1/docs`; health `http://localhost:8000/api/v1/health`.

## 4. Staging / Production Deployment

See `docs/09-GOOGLE-CLOUD-SPECIFICATION.md` for the full gcloud sequence. Summary:

```bash
# build
gcloud builds submit ./backend  --tag gcr.io/$GCP_PROJECT/venturepilot-backend
gcloud builds submit ./frontend --tag gcr.io/$GCP_PROJECT/venturepilot-frontend

# migrate (one-off Cloud Run Job)
gcloud run jobs execute vp-migrate

# deploy
gcloud run deploy venturepilot-backend --image ... --region asia-south1 --allow-unauthenticated \
  --set-secrets "..." --set-env-vars "..." --add-cloudsql-instances ...

gcloud run deploy venturepilot-frontend --image ... --region asia-south1 --allow-unauthenticated \
  --set-env-vars "NEXT_PUBLIC_API_BASE=https://<backend>.run.app/api/v1"
```

## 5. CI/CD (GitHub Actions)

File: `.github/workflows/deploy.yml`.

Triggers:
- `push` to `staging` -> deploy to staging.
- `push` tag `v*` to `main` -> deploy to production.

Steps:
1. Checkout.
2. Auth to GCP via OIDC (workload identity federation).
3. Backend: ruff, mypy, bandit, pip-audit, pytest (coverage gate 85%).
4. Frontend: lint, tsc, jest, playwright.
5. Build images -> Artifact Registry.
6. Run migration job (staging & prod).
7. Deploy Cloud Run services; traffic 100% new revision.
8. Smoke test `/health`.
9. (prod only) post-deploy E2E gate before traffic promotion.

CI badge in README.

## 6. Migration Strategy

- Migrations in `backend/alembic/versions/`.
- Production: Cloud Run Job `vp-migrate` runs `alembic upgrade head` before new revision traffic.
- Idempotent; safe to re-run.
- Downgrades supported for additive-only changes; destructive downgrades documented.

## 7. Health & Rollback

- `GET /api/v1/health` returns DB + Gemini status; non-200 -> revision unhealthy.
- Cloud Run: each new revision tested via traffic split 10% -> 100% on health pass.
- Rollback: `gcloud run services set-traffic --to-revision <REV>`.
- DB: Cloud SQL automated backups (7-day prod); restore documented.

## 8. DNS & TLS

- MVP: Cloud Run default URL (managed TLS).
- Production: custom domain via `gcloud run domain-mappings` + managed cert (future).

## 9. Observability Wiring

- Cloud Run sends logs to Cloud Logging automatically (structured JSON parsed).
- `/metrics` (Prometheus) scraped by Cloud Monitoring (or export custom metrics).
- Dashboard JSON saved in `docs/appendix-monitoring-dashboard.json`.

## 10. Cost & Sustainability Controls

- Always-free tier covers staging backend.
- Staging Cloud SQL: stop outside demo hours (script in `scripts/`).
- Budget alerts on GCP Billing (50%/100% thresholds).

## 11. Evidence Capture Script

`scripts/evidence-gcloud.sh`:
- runs `gcloud logging read` for the demo run (filter by request_id tag).
- `gcloud monitoring metrics-descriptors` + custom metric read for automation rate.
- `gcloud run services describe` + `gcloud builds list`.
- Writes `evidence/gcp-*.{md,json}` used in `14-HACKATHON-EVIDENCE.md`.

## 12. Deployment Acceptance

- [ ] `docker compose up --build` runs locally.
- [ ] Staging deploy returns 200 on /health.
- [ ] Migration job succeeds against Cloud SQL.
- [ ] E2E (API) green against staging.
- [ ] Evidence artifacts captured.
