#!/usr/bin/env node
/**
 * Sync RES (Register of Economic Entities) data from ČSÚ opendata to Postgres.
 * Downloads res_data.csv and upserts into res_companies table.
 *
 * Run twice a month (e.g. cron: 0 2 1,15 * *) or manually:
 *   node scripts/sync-res-data.mjs
 *
 * Requires: DATABASE_URL (postgresql://user:password@host:5432/dbname)
 */

import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { parse } from "csv-parse";
import pg from "pg";
import { Readable } from "stream";

const { Pool } = pg;

const RES_CSV_URL =
  "https://opendata.csu.gov.cz/soubory/od/od_org03/res_data.csv";
const BATCH_SIZE = 5000;

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("Missing env: DATABASE_URL (postgresql://user:password@host:5432/dbname)");
  process.exit(1);
}

const pool = new Pool({ connectionString: databaseUrl });

function mapRecord(row) {
  const ico = String(row.ICO ?? "").trim();
  const firma = String(row.FIRMA ?? "").trim();
  if (!ico || !firma) return null;

  const datumZaniku = row.DDATZAN?.trim() || null;
  const datumVzniku = row.DDATVZN?.trim() || null;
  const okreslau = row.OKRESLAU?.trim() || null;
  const obecText = row.OBEC_TEXT?.trim() || null;
  const psc = row.PSC?.trim() || null;

  return {
    ico,
    obchodni_jmeno: firma,
    datum_vzniku: datumVzniku,
    datum_zaniku: datumZaniku,
    okreslau,
    obec_text: obecText,
    psc,
  };
}

async function upsertBatch(batch) {
  if (batch.length === 0) return;

  const values = batch.flatMap((r) => [
    r.ico,
    r.obchodni_jmeno,
    r.datum_vzniku,
    r.datum_zaniku,
    r.okreslau,
    r.obec_text,
    r.psc,
  ]);
  const placeholders = batch
    .map(
      (_, i) =>
        `($${i * 7 + 1}, $${i * 7 + 2}, $${i * 7 + 3}, $${i * 7 + 4}, $${i * 7 + 5}, $${i * 7 + 6}, $${i * 7 + 7})`
    )
    .join(", ");

  await pool.query(
    `INSERT INTO res_companies (ico, obchodni_jmeno, datum_vzniku, datum_zaniku, okreslau, obec_text, psc)
     VALUES ${placeholders}
     ON CONFLICT (ico) DO UPDATE SET
       obchodni_jmeno = EXCLUDED.obchodni_jmeno,
       datum_vzniku = EXCLUDED.datum_vzniku,
       datum_zaniku = EXCLUDED.datum_zaniku,
       okreslau = EXCLUDED.okreslau,
       obec_text = EXCLUDED.obec_text,
       psc = EXCLUDED.psc,
       updated_at = NOW()`,
    values
  );
}

async function main() {
  console.log("Starting RES sync...");
  console.log("Fetching", RES_CSV_URL);

  // Do not request gzip - Czech Statistical Office returns plain CSV; gzip would cause "incorrect header check"
  const res = await fetch(RES_CSV_URL);

  if (!res.ok) {
    throw new Error(`Fetch failed: ${res.status} ${res.statusText}`);
  }

  const body = res.body;
  if (!body) {
    throw new Error("No response body");
  }

  const nodeStream = Readable.fromWeb(body);
  const parseStream = nodeStream.pipe(
    parse({
      columns: true,
      skip_empty_lines: true,
      relax_column_count: true,
      trim: true,
    })
  );

  let total = 0;
  let batch = [];

  for await (const record of parseStream) {
    const mapped = mapRecord(record);
    if (!mapped) continue;

    batch.push(mapped);
    if (batch.length >= BATCH_SIZE) {
      await upsertBatch(batch);
      total += batch.length;
      console.log(`Upserted ${total} rows...`);
      batch = [];
    }
  }

  if (batch.length > 0) {
    await upsertBatch(batch);
    total += batch.length;
  }

  await pool.end();
  console.log(`Done. Total: ${total} companies.`);
}

main().catch((err) => {
  const msg = err instanceof Error ? err.message : String(err);
  console.error("sync-res-data failed:", msg);
  pool.end().catch(() => {});
  process.exit(1);
});
