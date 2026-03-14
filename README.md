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
