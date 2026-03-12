/**
 * Codebooks for legal forms and CZ-NACE from Czech Statistical Office (ČSÚ).
 * Loaded on app startup (instrumentation) or on first use.
 * Falls back to static data on network error.
 *
 * Source: apl.czso.cz/iSMS/do_cis_export
 * - Legal forms: kodcis=56 (FORMA)
 * - CZ-NACE: kodcis=80004
 */

const CSU_FORMA_URL =
  "https://apl.czso.cz/iSMS/do_cis_export?kodcis=56&typdat=0&cisjaz=203&format=2&separator=%2C";
const CSU_NACE_URL =
  "https://apl.czso.cz/iSMS/do_cis_export?kodcis=80004&typdat=0&cisjaz=203&format=2&separator=%2C";

/** Fallback – legal forms (used on network error or before load) */
const FALLBACK_PRAVNI_FORMY: Record<string, string> = {
  "000": "Zatím neurčeno",
  "101": "Fyzická osoba podnikající dle živnostenského zákona",
  "102":
    "Fyzická osoba podnikající dle živnostenského zákona zapsaná v obchodním rejstříku",
  "111": "Veřejná obchodní společnost",
  "112": "Společnost s ručením omezeným",
  "113": "Společnost komanditní",
  "121": "Akciová společnost",
  "141": "Obecně prospěšná společnost",
  "205": "Družstvo",
  "233": "Bytové družstvo",
  "301": "Státní podnik",
  "321": "Rozpočtová organizace",
  "331": "Příspěvková organizace",
  "706": "Spolek",
  "999": "Ostatní",
};

/** Fallback – CZ-NACE sections (used on network error or before load) */
const FALLBACK_NACE_ODDILY: Record<string, string> = {
  "01": "Rostlinná a živočišná výroba, myslivost a související činnosti",
  "47": "Maloobchod, kromě motorových vozidel",
  "56": "Stravování a pohostinství",
  "62": "Činnosti v oblasti informačních technologií",
  "68": "Činnosti v oblasti nemovitostí",
  "69": "Právní a účetnické činnosti",
  "70": "Činnosti vedení podniků; poradenství v oblasti řízení",
};

let pravniFormyCache: Record<string, string> | null = null;
let naceCache: Record<string, string> | null = null;
let loadPromise: Promise<void> | null = null;

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      inQuotes = !inQuotes;
    } else if (c === "," && !inQuotes) {
      result.push(current.replace(/^"|"$/g, "").trim());
      current = "";
    } else {
      current += c;
    }
  }
  result.push(current.replace(/^"|"$/g, "").trim());
  return result;
}

function parseCsvWithHeader(csv: string): { header: string[]; rows: string[][] } {
  const lines = csv.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { header: [], rows: [] };
  const header = parseCsvLine(lines[0]);
  const rows = lines.slice(1).map(parseCsvLine);
  return { header, rows };
}

async function fetchCsv(url: string): Promise<string> {
  const res = await fetch(url, {
    headers: { Accept: "text/csv" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`ČSÚ fetch failed: ${res.status}`);
  return res.text();
}

async function loadCiselnikFromCsv(
  url: string,
  fallback: Record<string, string>,
  transformKod?: (kod: string) => string
): Promise<Record<string, string>> {
  const csv = await fetchCsv(url);
  const { header, rows } = parseCsvWithHeader(csv);
  const chodnotaIdx = header.indexOf("chodnota");
  const textIdx = header.indexOf("text");
  if (chodnotaIdx < 0 || textIdx < 0) return fallback;

  const transform = transformKod ?? ((k: string) => k);
  const map: Record<string, string> = {};
  for (const row of rows) {
    const rawKod = row[chodnotaIdx]?.trim();
    const kod = rawKod ? transform(rawKod) : "";
    const text = row[textIdx]?.trim();
    if (kod && text) map[kod] = text;
  }
  return Object.keys(map).length > 0 ? map : fallback;
}

async function loadPravniFormy(): Promise<Record<string, string>> {
  return loadCiselnikFromCsv(CSU_FORMA_URL, FALLBACK_PRAVNI_FORMY);
}

async function loadNace(): Promise<Record<string, string>> {
  return loadCiselnikFromCsv(CSU_NACE_URL, FALLBACK_NACE_ODDILY, (k) =>
    k.replace(/\s/g, "")
  );
}

function isServer(): boolean {
  return typeof window === "undefined";
}

async function loadFromApi(): Promise<{
  pravniFormy: Record<string, string>;
  nace: Record<string, string>;
}> {
  const res = await fetch("/api/ciselniky");
  if (!res.ok) throw new Error(`API ciselniky failed: ${res.status}`);
  return res.json();
}

async function loadCiselniky(): Promise<void> {
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    try {
      if (isServer()) {
        const [forma, nace] = await Promise.all([
          loadPravniFormy(),
          loadNace(),
        ]);
        pravniFormyCache = forma;
        naceCache = nace;
      } else {
        const { pravniFormy, nace } = await loadFromApi();
        pravniFormyCache = pravniFormy;
        naceCache = nace;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn("[ciselniky] Load failed, using fallback:", msg);
      pravniFormyCache = FALLBACK_PRAVNI_FORMY;
      naceCache = FALLBACK_NACE_ODDILY;
    }
  })();
  return loadPromise;
}

/**
 * Loads codebooks. Called from instrumentation on startup.
 * Can also be called manually for preloading.
 */
export async function initCiselniky(): Promise<void> {
  await loadCiselniky();
}

function ensureLoaded(): void {
  if (pravniFormyCache && naceCache) return;
  loadCiselniky().catch(() => {});
}

export function getPravniFormy(): Record<string, string> {
  ensureLoaded();
  return pravniFormyCache ?? FALLBACK_PRAVNI_FORMY;
}

export function getNace(): Record<string, string> {
  ensureLoaded();
  return naceCache ?? FALLBACK_NACE_ODDILY;
}

export function getPravniFormaText(kod: string | undefined): string {
  if (!kod) return "—";
  const normalized = String(kod).trim();
  const map = getPravniFormy();
  return map[normalized] ?? `${kod} (kód právní formy)`;
}

function normalizeNaceKod(kod: string): string {
  return String(kod).replace(/\s/g, "").replace(".", "").trim();
}

export function getCzNaceText(kod: string | undefined): string {
  if (!kod) return "—";
  const normalized = normalizeNaceKod(kod);
  const map = getNace();

  if (map[normalized]) return `${kod} – ${map[normalized]}`;
  const oddil = normalized.slice(0, 2);
  if (map[oddil]) return `${kod} – ${map[oddil]}`;

  return `${kod} (obor činnosti)`;
}
