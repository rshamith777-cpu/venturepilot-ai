# 09 — Google Cloud Specification

**Product:** VenturePilot AI
**Status:** Approved for implementation

---

## 1. Google Cloud Products Used (MVP)

| Product | Purpose | Why GCP / why here |
|---------|---------|--------------------|
| Cloud Run | Host FastAPI backend (production container) | Serverless, per-request autoscaling, integrates with Cloud SQL IAM; meets hackathon ">=1 GCP product" requirement |
| Cloud SQL (PostgreSQL) | Managed PostgreSQL database | Fully managed HA Postgres, private IP, automatic backups |
| Secret Manager | Store GEMINI_API_KEY, JWT_SECRET, DB password | Central secret store, IAM access control, no secrets in code |
| Cloud Logging | Structured application logs | Native log ingestion, queryable |
| Cloud Monitoring | Metrics, dashboards, alerts | SLI/SLO visibility |
| Cloud Build | CI/CD: build image + deploy | Managed build/deploy pipeline |
| Artifact Registry | Container image registry | Secure private images |

## 2. Deployment Physical Architecture

```
Internet
  |  HTTPS (managed TLS)
  v
Cloud Run HTTPS
  |-- Service: frontend (Next.js SSR)   [optional; can be Cloud Storage static later]
  |-- Service: backend (FastAPI)
  |       concurrency=80
  |       |
  |       v
  |   Cloud SQL (PostgreSQL, HA, private IP)
  |       |
  |   Serverless VPC Access connector (1 req/sec baseline)
  |
  |   Secret Manager -> mounted as env vars into Cloud Run (no keys in code)
  |
  Google AI (Gemini API)  <-- key from Secret Manager, never in frontend
  |
  Cloud Logging (structured JSON logs)
  Cloud Monitoring (metrics/dashboards/alerts)
  Artifact Registry (container images)
  Cloud Build (CI/CD)
```

## 3. Environment Variables (production, injected via Secret Manager / Cloud Run)

| Variable | Source | Consumer |
|----------|--------|----------|
| DATABASE_URL | Cloud SQL + Secret Manager password | Backend |
| GEMINI_API_KEY | Secret Manager | Backend (Gemini) |
| JWT_SECRET | Secret Manager | Backend (auth) |
| ENVIRONMENT | literal "production" | Backend |
| NEXT_PUBLIC_API_BASE | literal | Frontend |
| GOOGLE_CLOUD_PROJECT | Cloud Run runtime | Backend |

Frontend receives ONLY `NEXT_PUBLIC_API_BASE` — never `GEMINI_API_KEY`, `JWT_SECRET`, or DB credentials.

## 4. Local vs Staging vs Production

| Env | DB | Image | Secrets | Auth |
|-----|----|-------|---------|------|
| local | Docker Compose Postgres | local build | .env (gitignored) | dev JWT secret |
| staging | Cloud SQL (stage) | staging tag | Secret Manager (staging) | staging JWT |
| production | Cloud SQL (HA) | prod/semver tag | Secret Manager (prod) | prod JWT |

## 5. Deployment Process

### Local
```
docker compose up --build
# frontend :3000, backend :8000, db :5432, redis :6379
```

### Staging / Production (Cloud Shell or GitHub Actions runner — local env has no gcloud)

```bash
export GCP_PROJECT=venturepilot-ai-demo
gcloud auth application-default login
gcloud config set project $GCP_PROJECT

# Enable APIs
gcloud services enable run.googleapis.com sqladmin.googleapis.com \
  secretmanager.googleapis.com artifactregistry.googleapis.com \
  cloudbuild.googleapis.com monitoring.googleapis.com logging.googleapis.com

# Service account
gcloud iam service-accounts create venturepilot-sa --display-name "VenturePilot runtime"
gcloud projects add-iam-policy-binding $GCP_PROJECT \
  --member "serviceAccount:venturepilot-sa@$GCP_PROJECT.iam.gservice.org" \
  --role "roles/run.admin"
gcloud projects add-iam-policy-binding $GCP_PROJECT \
  --member "serviceAccount:venturepilot-sa@$GCP_PROJECT.iam.gservice.org" \
  --role "roles/cloudsql.client"
gcloud projects add-iam-policy-binding $GCP_PROJECT \
  --member "serviceAccount:venturepilot-sa@$GCP_PROJECT.iam.gservice.org" \
  --role "roles/secretmanager.secretAccessor"
gcloud projects add-iam-policy-binding $GCP_PROJECT \
  --member "serviceAccount:venturepilot-sa@$GCP_PROJECT.iam.gservice.org" \
  --role "roles/logging.logWriter"
gcloud projects add-iam-policy-binding $GCP_PROJECT \
  --member "serviceAccount:venturepilot-sa@$GCP_PROJECT.iam.gservice.org" \
  --role "roles/monitoring.metricWriter"

# Cloud SQL (prod: HA)
gcloud sql instances create vp-db --database-version=POSTGRES_16 \
  --tier=db-g1-small --region=asia-south1 --availability-type=REGIONAL
gcloud sql databases create venturepilot --instance=vp-db
gcloud sql users create venturepilot --instance=vp-db --password=$(openssl rand -base64 32)

# Secrets
printf '%s' "$JWT_SECRET" | gcloud secrets create jwt-secret --data-file=-
printf '%s' "$GEMINI_API_KEY" | gcloud secrets create gemini-api-key --data-file=-
printf '%s' "$DB_PASSWORD" | gcloud secrets create db-password --data-file=-
for s in jwt-secret gemini-api-key db-password; do
  gcloud secrets add-iam-policy-binding $s \
    --member "serviceAccount:venturepilot-sa@$GCP_PROJECT.iam.gservice.org" \
    --role roles/secretmanager.secretAccessor
done

# Build + push
gcloud builds submit ./backend --tag gcr.io/$GCP_PROJECT/venturepilot-backend
gcloud builds submit ./frontend --tag gcr.io/$GCP_PROJECT/venturepilot-frontend

# Migrate (run a one-off job against Cloud SQL with cloud-sql-proxy)
INSTANCE_CONN=$(gcloud sql instances describe vp-db --format='value(connectionName)')
gcloud run jobs create vp-migrate --image gcr.io/$GCP_PROJECT/venturepilot-backend \
  --set-secrets "DB_PASSWORD=db-password:latest" \
  --set-env-vars "DATABASE_URL=postgresql+asyncpg://venturepilot:\$DB_PASSWORD@/venturepilot?host=/cloudsql/$INSTANCE_CONN" \
  --task-timeout=300s
gcloud run jobs execute vp-migrate

# Deploy backend
gcloud run deploy venturepilot-backend \
  --image gcr.io/$GCP_PROJECT/venturepilot-backend \
  --region asia-south1 --platform managed \
  --service-account venturepilot-sa@$GCP_PROJECT.iam.gservice.org \
  --set-secrets "GEMINI_API_KEY=gemini-api-key:latest,JWT_SECRET=jwt-secret:latest,DB_PASSWORD=db-password:latest" \
  --set-env-vars "ENVIRONMENT=production,DATABASE_URL=postgresql+asyncpg://venturepilot:\$DB_PASSWORD@/venturepilot?host=/cloudsql/$INSTANCE_CONN" \
  --add-cloudsql-instances $INSTANCE_CONN \
  --allow-unauthenticated

# Deploy frontend
gcloud run deploy venturepilot-frontend \
  --image gcr.io/$GCP_PROJECT/venturepilot-frontend \
  --region asia-south1 --platform managed \
  --set-env-vars "NEXT_PUBLIC_API_BASE=https://venturepilot-backend-<hash>-uc.a.run.app/api/v1" \
  --allow-unauthenticated
```

## 6. VPC & Networking

- Serverless VPC Access connector to Cloud SQL (private IP).
- Cloud Run ingress: `all` (public) for MVP; restrict via Cloud Armor later.
- DB private IP; no public internet exposure for Postgres.

## 7. Monitoring & Logs

### Cloud Logging
- Structured JSON; queryable:
  - `resource.type="cloud_run_revision"`
  - fields: request_id, business_id, goal_id, agent_id, run_id, model, prompt_tokens, total_tokens, latency, error.
- Retention: 30 days default.

### Cloud Monitoring (dashboards)
- Latency: `cloud_run.googleapis.com/request_latencies`
- AI errors: custom metric `ai_errors_count`
- Automation rate: custom metric `ai_automation_rate`
- Errors: 4xx/5xx ratio
- Alerts: AI error rate > 5% for 5 min -> email.

## 8. Cost Considerations (INR equivalent @ GCP pricing)

| Resource | Approx. monthly (dev/staging) |
|----------|-------------------------------|
| Cloud Run backend (always-free tier) | ~0 (negligible at hackathon traffic) |
| Cloud SQL db-f1-micro (staging) | ~₹100–₹600 |
| Artifact Registry | ~0 |
| Secret Manager | ~0 |
| Network egress | minimal (within GCP) |

Production estimate (hackathon scale): < ₹2,000/month. Documented actual usage post-deploy.

## 9. Service Account & Permissions (least privilege)

- `venturepilot-sa` with: `roles/run.admin`, `roles/cloudsql.client`, `roles/secretmanager.secretAccessor`, `roles/logging.logWriter`, `roles/monitoring.metricWriter`, `roles/monitoring.viewer`, `roles/artifactregistry.reader`.
- Backend SA cannot manage GCP resources; only reads secrets + writes logs.

## 10. Disaster Recovery & Backup

- Cloud SQL automated backups (7-day) + binary logging (prod).
- Restore test documented in `12-DEPLOYMENT-PLAN.md`.
- Migration job is idempotent; safe to re-run.

## 11. Production Evidence Capture

Script `scripts/evidence-gcloud.sh` runs:
- `gcloud logging read "resource.type=cloud_run_revision ..."` for the demo run.
- `gcloud monitoring metrics` snapshots.
- `gcloud run services describe`, `gcloud sql instances describe`.
Outputs Markdown + JSON snapshots to `evidence/`.

## 12. Genuine Usage Guarantee

- GEMINI_API_KEY read from Secret Manager / env at request time; backend makes real HTTPS call to `generativelanguage.googleapis.com`.
- Token counts + model stored from actual API response `usage_metadata`.
- Execution feed is generated ONLY from persisted `execution_events` — never fabricated.
- `simulated=true` only when the business has `demo_mode=true`.
