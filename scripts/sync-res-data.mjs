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

  const ddatzan = row.DDATZAN?.trim();
  const datumZaniku = ddatzan && ddatzan !== "" ? ddatzan : null;
  const ddatzvn = row.DDATVZN?.trim();
  const datumVzniku = ddatzvn && ddatzvn !== "" ? ddatzvn : null;

  return {
    ico,
    obchodni_jmeno: firma,
    datum_vzniku: datumVzniku,
    datum_zaniku: datumZaniku,
  };
}

async function upsertBatch(batch) {
  if (batch.length === 0) return;

  const values = batch.flatMap((r) => [r.ico, r.obchodni_jmeno, r.datum_vzniku, r.datum_zaniku]);
  const placeholders = batch
    .map(
      (_, i) =>
        `($${i * 4 + 1}, $${i * 4 + 2}, $${i * 4 + 3}, $${i * 4 + 4})`
    )
    .join(", ");

  await pool.query(
    `INSERT INTO res_companies (ico, obchodni_jmeno, datum_vzniku, datum_zaniku)
     VALUES ${placeholders}
     ON CONFLICT (ico) DO UPDATE SET
       obchodni_jmeno = EXCLUDED.obchodni_jmeno,
       datum_vzniku = EXCLUDED.datum_vzniku,
       datum_zaniku = EXCLUDED.datum_zaniku,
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
