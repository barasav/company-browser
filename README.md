# Company Browser

Company browser – list from RES (Czech Statistical Office), details from ARES.

**Live demo:** [https://company-browser-678987371731.us-central1.run.app/](https://company-browser-678987371731.us-central1.run.app/)

## Setup

1. **Postgres** – use local Postgres (e.g. `brew install postgresql` on macOS). Create a database:

   ```bash
   createdb company_browser
   ```

2. **Migration** – run the migrations:

   ```bash
   psql -d company_browser -f db/migrations/001_create_res_companies.sql
   psql -d company_browser -f db/migrations/002_add_res_companies_location.sql
   ```

3. **Env** – copy `.env.example` to `.env.local` and set `DATABASE_URL` for your local Postgres (user, password).

4. **Sync RES** – download data from ČSU:

   ```bash
   npm run sync:res
   ```

## Background jobs (periodic sync)

ČSU data is updated on the 15th and at the end of each month. For regular sync, run:

```bash
# Crontab (2:00 on the 1st and 15th of each month)
0 2 1,15 * * cd /path/to/company-browser && npm run sync:res

# Optional: refresh codebooks weekly (Sunday at 3:00)
0 3 * * 0 cd /path/to/company-browser && npm run sync:ciselniky
```

## Rate limiting

The app limits requests per IP to protect against overload. Default: **60 requests per 60 seconds** for `/api/*` and `/companies/*`.

Configurable via env (optional):

- `RATE_LIMIT_MAX_REQUESTS` (default: 60)
- `RATE_LIMIT_WINDOW_SEC` (default: 60)

When exceeded, the API returns HTTP 429 with `Retry-After` header.

## Scripts

- `npm run dev` – development
- `npm run test` – run tests (Vitest, watch mode)
- `npm run test:run` – run tests once
- `npm run sync:res` – downloads RES CSV from ČSU and loads into DB (~500 MB, may take several minutes)
- `npm run sync:ciselniky` – refreshes legal forms, CZ-NACE, and districts snapshot from ČSÚ

---

## Data sources

- **RES:** Company list from ČSÚ RES CSV.
- **ARES:** Company detail from public ARES API (VR, with vyhledat fallback).
- **Číselníky (codebooks):** Legal forms, CZ-NACE, and districts are loaded from ČSÚ API. If loading fails, static fallbacks are used so the app continues to work.

---

## Known Issues

- **ARES limitations:** ARES does not provide contact details for management (email, phone) nor turnover (obrat). These would require paid data sources (e.g. MERK). This is out of scope for the current assignment due to lack of free alternatives.

- **No full-text search:** The list supports only location filters (okreslau, obec, psc). Searching by company name is not implemented.

- **No authentication:** The API is open. Rate limiting per IP is in place; user accounts would add per-user limits.

- **RES sync:** Full CSV download (~500 MB) takes several minutes. No incremental sync; ČSÚ does not provide a delta API.

- **ARES dependency:** Company detail depends on ARES availability. No caching of detail responses.

- **GCP configuration:** First-time setup of Google Cloud Platform (Cloud Run, IAM, secrets, build configuration) required learning the GCP ecosystem.

- **Production data:** The production database does not contain complete RES data due to space savings.

- **No scheduled jobs in production:** Cloud Run is serverless and does not run background processes. Periodic jobs (`npm run sync:res`, `npm run sync:ciselniky`) do not run automatically in production; they must be triggered manually (e.g. locally with production `DATABASE_URL` or via Cloud Shell) or via an external scheduler.

- **Back navigation from company detail:** With more time, the app would return from the company detail page back to the filter results or the correct page where the user left off, instead of a generic list view.

---

## What Would Have Been Done Differently

- **Paid API:** Ideally, use a single paid provider (e.g. MERK) that covers list, detail, contacts, and turnover. This would simplify the architecture and remove the need for RES sync + ARES hybrid.

- **User accounts:** Add authentication and per-user request limits to control costs and abuse (IP-based rate limiting is already in place).

- **Detail caching:** Cache ARES detail responses (Redis or DB) to reduce external API load and improve response time.

- **Full-text search:** Add search by company name (e.g. `pg_trgm` or full-text index on `obchodni_jmeno`).

- **Scheduled RES sync in production:** Use Cloud Scheduler + Cloud Run Job (or a protected HTTP endpoint that triggers the sync) to run `npm run sync:res` on the 1st and 15th of each month. Alternatively, a GitHub Actions workflow with `schedule` could run the sync from CI.

---

## Time Spent

~10 hours
