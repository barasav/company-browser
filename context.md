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

---

## Challenges Along the Way

- **ARES list endpoint:** ARES API returned errors on unfiltered list requests, so we could not use it for listing companies. This led to the RES (ČSÚ) + local DB approach instead.

- **Detail endpoint coverage:** Several ARES endpoints were tested to find ones that (a) provide all required fields for company detail and (b) cover companies from all registers (VR, RZP, ROS, etc.). The solution: VR for entities in the commercial register, with vyhledat fallback for others; vyhledat also supplements CZ-NACE codes that VR does not return.

- **Code translations:** ARES returns codes for legal forms (pravniForma) and activities (CZ-NACE) without human-readable labels. We load codebooks from ČSÚ (apl2.czso.cz) for translations, with static fallbacks when the external service is unavailable.
