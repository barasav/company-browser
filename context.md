# Context

## Architecture Overview

**List of companies (ČR):** Data is loaded into a local Postgres database via background sync jobs. Public API sources (ARES) do not provide a list/search endpoint, so we use ČSÚ (Czech Statistical Office) RES opendata CSV instead. The sync script downloads `res_data.csv` (~500 MB) and upserts into `res_companies`. Location filtering (okreslau, obec, psc) is applied in the database.

**Company detail:** Fetched on demand from public ARES API (ekonomicke-subjekty-vr, with vyhledat fallback for entities not in the commercial register).

## Data Sources

| Source | Purpose | Update frequency |
|--------|---------|------------------|
| ČSÚ RES opendata | List of companies, location (okreslau, obec, psc) | 15th and end of each month |
| ARES VR API | Company detail (VR entities) | Real-time |
| ARES vyhledat | Detail fallback + CZ-NACE codes | Real-time |

## Tech Stack

- Next.js (App Router)
- Postgres (list storage)
- Vitest (tests)
