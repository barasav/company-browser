-- RES (Registr ekonomických subjektů) - companies table
-- Populated by sync script from ČSU opendata res_data.csv

CREATE TABLE IF NOT EXISTS res_companies (
  ico TEXT PRIMARY KEY,
  obchodni_jmeno TEXT NOT NULL,
  datum_vzniku DATE,
  datum_zaniku DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for ordering by business name (used on home page list)
CREATE INDEX IF NOT EXISTS idx_res_companies_obchodni_jmeno ON res_companies (obchodni_jmeno);

-- Index for pagination (obchodni_jmeno + ico for stable ordering)
CREATE INDEX IF NOT EXISTS idx_res_companies_list ON res_companies (obchodni_jmeno, ico);
