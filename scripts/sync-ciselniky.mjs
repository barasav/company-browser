#!/usr/bin/env node
/**
 * Sync codebooks (legal forms, CZ-NACE, districts) from ČSÚ to JSON snapshot.
 * Run before build or periodically: node scripts/sync-ciselniky.mjs
 *
 * Output: lib/data/ciselniky-snapshot.json
 * Source: apl2.czso.cz/iSMS/do_cis_export
 */

import { writeFileSync, mkdirSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_PATH = join(__dirname, "..", "lib", "data", "ciselniky-snapshot.json");

const CSU_BASE = "https://apl2.czso.cz/iSMS/do_cis_export";
const CSU_FORMA_URL =
  `${CSU_BASE}?kodcis=56&typdat=0&cisjaz=203&format=2&separator=%2C`;
const CSU_NACE_URL =
  `${CSU_BASE}?kodcis=80004&typdat=0&cisjaz=203&format=2&separator=%2C`;
const CSU_OKRESY_URL =
  `${CSU_BASE}?kodcis=109&typdat=0&cisjaz=203&format=2&separator=%2C`;

const OKRES_LAU_PATTERN = /^CZ\d{4}$/;

async function fetchCsv(url) {
  const res = await fetch(url, { headers: { Accept: "text/csv" } });
  if (!res.ok) throw new Error(`ČSÚ fetch failed: ${res.status} ${url}`);
  return res.text();
}

function parseCsvWithHeader(csv) {
  const lines = csv.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { header: [], rows: [] };
  const parseLine = (line) => {
    const result = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') inQuotes = !inQuotes;
      else if (c === "," && !inQuotes) {
        result.push(current.replace(/^"|"$/g, "").trim());
        current = "";
      } else current += c;
    }
    result.push(current.replace(/^"|"$/g, "").trim());
    return result;
  };
  const header = parseLine(lines[0]);
  const rows = lines.slice(1).map(parseLine);
  return { header, rows };
}

function loadCiselnikFromCsv(csv, transformKod = (k) => k) {
  const { header, rows } = parseCsvWithHeader(csv);
  const chodnotaIdx = header.indexOf("chodnota");
  const textIdx = header.indexOf("text");
  if (chodnotaIdx < 0 || textIdx < 0) return {};

  const map = {};
  for (const row of rows) {
    const rawKod = row[chodnotaIdx]?.trim();
    const kod = rawKod ? transformKod(rawKod) : "";
    const text = row[textIdx]?.trim();
    if (kod && text) map[kod] = text;
  }
  return map;
}

function processOkresy(raw) {
  const filtered = Object.entries(raw).filter(([kod]) =>
    OKRES_LAU_PATTERN.test(kod)
  );
  const seen = new Set();
  const result = {};
  for (const [kod, nazev] of filtered.sort(([ka, a], [kb, b]) =>
    a.localeCompare(b) || ka.localeCompare(kb)
  )) {
    if (seen.has(nazev)) continue;
    seen.add(nazev);
    result[kod] = nazev;
  }
  return result;
}

async function main() {
  console.log("Syncing codebooks from ČSÚ...");

  const formaCsv = await fetchCsv(CSU_FORMA_URL);
  const naceCsv = await fetchCsv(CSU_NACE_URL);
  const okresyCsv = await fetchCsv(CSU_OKRESY_URL);

  const pravniFormy = loadCiselnikFromCsv(formaCsv);
  const nace = loadCiselnikFromCsv(naceCsv, (k) =>
    k.replace(/\s/g, "").replace(/\./g, "")
  );
  const okresyRaw = loadCiselnikFromCsv(okresyCsv, (k) => k.replace(/\s/g, ""));
  const okresy = processOkresy(okresyRaw);

  const snapshot = { pravniFormy, nace, okresy };
  mkdirSync(dirname(OUT_PATH), { recursive: true });
  writeFileSync(OUT_PATH, JSON.stringify(snapshot, null, 2), "utf8");

  console.log(
    `Done. pravniFormy: ${Object.keys(pravniFormy).length}, nace: ${Object.keys(nace).length}, okresy: ${Object.keys(okresy).length}`
  );
  console.log(`Written to ${OUT_PATH}`);
}

main().catch((err) => {
  console.error("sync-ciselniky failed:", err.message);
  process.exit(1);
});
