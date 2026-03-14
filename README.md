# Company Browser

Company browser – list from RES (Czech Statistical Office), details from ARES.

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

## Background job (twice monthly)

ČSU data is updated on the 15th and at the end of each month. For regular sync, run:

```bash
# Crontab (2:00 on the 1st and 15th of each month)
0 2 1,15 * * cd /path/to/company-browser && npm run sync:res
```

## Scripts

- `npm run dev` – development
- `npm run test` – run tests (Vitest, watch mode)
- `npm run test:run` – run tests once
- `npm run sync:res` – downloads RES CSV from ČSU and loads into DB (~500 MB, may take several minutes)

---

## Data sources

- **RES:** Company list from ČSÚ RES CSV.
- **ARES:** Company detail from public ARES API (VR, with vyhledat fallback).
- **Číselníky (codebooks):** Legal forms, CZ-NACE, and districts are loaded from ČSÚ API. If loading fails, static fallbacks are used so the app continues to work.

---

## Known Issues

- **ARES limitations:** ARES does not provide contact details for management (email, phone) nor turnover (obrat). These would require paid data sources (e.g. MERK). This is out of scope for the current assignment due to lack of free alternatives.

- **No full-text search:** The list supports only location filters (okreslau, obec, psc). Searching by company name is not implemented.

- **No authentication / rate limiting:** The API is open. In production, user accounts and request limits would be needed.

- **RES sync:** Full CSV download (~500 MB) takes several minutes. No incremental sync; ČSÚ does not provide a delta API.

- **ARES dependency:** Company detail depends on ARES availability. No caching of detail responses.

---

## What Would Have Been Done Differently

- **Paid API:** Ideally, use a single paid provider (e.g. MERK) that covers list, detail, contacts, and turnover. This would simplify the architecture and remove the need for RES sync + ARES hybrid.

- **User accounts and rate limiting:** Add authentication and per-user request limits to control costs and abuse.

- **Detail caching:** Cache ARES detail responses (Redis or DB) to reduce external API load and improve response time.

- **Full-text search:** Add search by company name (e.g. `pg_trgm` or full-text index on `obchodni_jmeno`).

---

## Time Spent

~8 hours
