/**
 * Codebooks for legal forms, CZ-NACE, and districts (OKRES_LAU).
 * Data is loaded from a JSON snapshot generated at sync/build time.
 * Run `npm run sync:ciselniky` to refresh the snapshot from ČSÚ.
 */

import snapshot from "./ciselniky-snapshot.json";

const pravniFormy = snapshot.pravniFormy as Record<string, string>;
const nace = snapshot.nace as Record<string, string>;
const okresy = snapshot.okresy as Record<string, string>;

export function getPravniFormy(): Record<string, string> {
  return pravniFormy;
}

export function getNace(): Record<string, string> {
  return nace;
}

export function getOkresy(): Record<string, string> {
  return okresy;
}

/** District code pattern (OKRES_LAU, ČSÚ kodcis 109): CZ + 4 digits, e.g. CZ0100, CZ0201 */
export const OKRES_LAU_PATTERN = /^CZ\d{4}$/;

export function getPravniFormaText(kod: string | undefined): string {
  if (!kod) return "—";
  const normalized = String(kod).trim();
  const text = pravniFormy[normalized];
  return text ?? `${kod} (kód právní formy)`;
}

function normalizeNaceKod(kod: string): string {
  return String(kod).replace(/\s/g, "").replace(/\./g, "").trim();
}

/**
 * Tries hierarchical lookup: exact code, then 4-char, 3-char, 2-char, 1-char prefix.
 * E.g. 49410 → try 49410, 4941, 494, 49, 4.
 */
function findNaceParentText(
  normalized: string,
  map: Record<string, string>
): string | undefined {
  if (map[normalized]) return map[normalized];
  for (let len = normalized.length - 1; len >= 1; len--) {
    const prefix = normalized.slice(0, len);
    if (map[prefix]) return map[prefix];
  }
  return undefined;
}

export function getCzNaceText(kod: string | undefined): string {
  if (!kod) return "—";
  const normalized = normalizeNaceKod(kod);
  if (!normalized) return "—";
  const text = findNaceParentText(normalized, nace);
  if (text) return `${kod} – ${text}`;
  return `${kod} (obor činnosti)`;
}
