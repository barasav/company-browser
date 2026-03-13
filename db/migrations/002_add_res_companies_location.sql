-- Add location columns for filtering by company headquarters (sídlo)
-- Data populated from ČSÚ res_data.csv: OKRESLAU, OBEC_TEXT, PSC

ALTER TABLE res_companies
  ADD COLUMN IF NOT EXISTS okreslau TEXT,
  ADD COLUMN IF NOT EXISTS obec_text TEXT,
  ADD COLUMN IF NOT EXISTS psc TEXT;

CREATE INDEX IF NOT EXISTS idx_res_companies_okreslau ON res_companies (okreslau);
-- GIN + pg_trgm for ILIKE '%value%' (B-tree cannot optimize leading wildcard)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS idx_res_companies_obec_text ON res_companies USING GIN (obec_text gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_res_companies_psc ON res_companies (psc);
