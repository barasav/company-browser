/**
 * Codebooks for legal forms and CZ-NACE from Czech Statistical Office (ČSÚ).
 * Loaded on app startup (instrumentation) or on first use.
 * Falls back to static data on network error.
 *
 * Source: apl2.czso.cz/iSMS/do_cis_export
 * - Legal forms: kodcis=56 (FORMA)
 * - CZ-NACE: kodcis=80004
 * - Districts (OKRES_LAU): kodcis=109
 */

const CSU_BASE = "https://apl2.czso.cz/iSMS/do_cis_export";
const CSU_FORMA_URL =
  `${CSU_BASE}?kodcis=56&typdat=0&cisjaz=203&format=2&separator=%2C`;
const CSU_NACE_URL =
  `${CSU_BASE}?kodcis=80004&typdat=0&cisjaz=203&format=2&separator=%2C`;
const CSU_OKRESY_URL =
  `${CSU_BASE}?kodcis=109&typdat=0&cisjaz=203&format=2&separator=%2C`;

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
  "325": "Organizační složka státu",
  "331": "Příspěvková organizace",
  "706": "Spolek",
  "999": "Ostatní",
};

/** Fallback – CZ-NACE oddíly/skupiny (used on network error or before load) */
const FALLBACK_NACE_ODDILY: Record<string, string> = {
  "00": "Volná živnost",
  "01": "Rostlinná a živočišná výroba, myslivost a související činnosti",
  "02": "Lesnictví a těžba dřeva",
  "03": "Rybolov a akvakultura",
  "05": "Těžba černého uhlí",
  "08": "Ostatní těžba",
  "10": "Výroba potravin",
  "13": "Výroba textilií",
  "14": "Výroba oděvů",
  "16": "Zpracování dřeva",
  "17": "Výroba papíru",
  "20": "Výroba chemických látek",
  "25": "Výroba kovových konstrukcí",
  "26": "Výroba elektronických součástek",
  "28": "Výroba strojů a zařízení",
  "29": "Výroba motorových vozidel",
  "33": "Opravy a instalace strojů",
  "35": "Výroba a rozvod elektřiny a plynu",
  "36": "Shromažďování a čištění vody",
  "37": "Činnosti související s odpady",
  "38": "Sanace a ostatní činnosti v oblasti odpadů",
  "39": "Sanace a ostatní činnosti v oblasti odpadů",
  "41": "Výstavba budov",
  "42": "Inženýrské činnosti ve výstavbě",
  "43": "Specializované stavební činnosti",
  "45": "Velkoobchod a maloobchod s motorovými vozidly",
  "46": "Velkoobchod",
  "47": "Maloobchod, kromě motorových vozidel",
  "49": "Pozemní a potrubní doprava",
  "52": "Skladování a vedlejší činnosti v dopravě",
  "53": "Poštovní a kurýrní činnosti",
  "55": "Ubytování",
  "56": "Stravování a pohostinství",
  "58": "Vydavatelství",
  "59": "Výroba filmů, videí a televizních programů",
  "60": "Rozhlasové a televizní vysílání",
  "61": "Telekomunikace",
  "62": "Činnosti v oblasti informačních technologií",
  "63": "Činnosti v oblasti informačních technologií",
  "64": "Peněžní zprostředkování",
  "68": "Činnosti v oblasti nemovitostí",
  "69": "Právní a účetnické činnosti",
  "70": "Činnosti vedení podniků; poradenství v oblasti řízení",
  "71": "Činnosti v oblasti architektury a inženýrství",
  "73": "Reklama a průzkum trhu",
  "74": "Ostatní odborné, vědecké a technické činnosti",
  "77": "Pronájem a operativní leasing",
  "79": "Činnosti cestovních kanceláří",
  "80": "Bezpečnostní a pátrací činnosti",
  "81": "Činnosti související s údržbou budov",
  "82": "Činnosti v oblasti administrativy a vedlejší činnosti",
  "84": "Veřejná správa a obrana",
  "85": "Vzdělávání",
  "86": "Zdravotní péče",
  "87": "Péče v zařízeních s ubytováním",
  "88": "Poskytování sociální péče bez ubytování",
  "90": "Tvůrčí, umělecké a zábavní činnosti",
  "91": "Činnosti knihoven, archivů, muzeí",
  "93": "Činnosti v oblasti sportu a zábavy",
  "94": "Činnosti členských organizací",
  "95": "Opravy počítačů a osobních věcí",
  "96": "Poskytování ostatních osobních služeb",
  "97": "Činnosti domácností jako zaměstnavatelů",
  "99": "Činnosti extrateritoriálních organizací",
};

/** Fallback – districts (OKRES_LAU, used on network error or before load) */
const FALLBACK_OKRESY: Record<string, string> = {
  CZ0100: "Hlavní město Praha",
  CZ0201: "Benešov",
  CZ0202: "Beroun",
  CZ0203: "Kladno",
  CZ0204: "Kolín",
  CZ0205: "Kutná Hora",
  CZ0206: "Mělník",
  CZ0207: "Mladá Boleslav",
  CZ0208: "Nymburk",
  CZ0209: "Praha-východ",
  CZ0210: "Praha-západ",
  CZ0211: "Příbram",
  CZ0212: "Rakovník",
  CZ0314: "České Budějovice",
  CZ0315: "Český Krumlov",
  CZ0316: "Jindřichův Hradec",
  CZ0317: "Písek",
  CZ0318: "Prachatice",
  CZ0319: "Strakonice",
  CZ0320: "Tábor",
  CZ0321: "Třeboň",
  CZ0641: "Blansko",
  CZ0642: "Brno-město",
  CZ0643: "Brno-venkov",
  CZ0644: "Břeclav",
  CZ0645: "Hodonín",
  CZ0646: "Vyškov",
  CZ0647: "Znojmo",
};

let pravniFormyCache: Record<string, string> | null = null;
let okresyCache: Record<string, string> | null = null;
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
  const map: Record<string, string> = { ...fallback };
  for (const row of rows) {
    const rawKod = row[chodnotaIdx]?.trim();
    const kod = rawKod ? transform(rawKod) : "";
    const text = row[textIdx]?.trim();
    if (kod && text) map[kod] = text;
  }
  return map;
}

async function loadPravniFormy(): Promise<Record<string, string>> {
  return loadCiselnikFromCsv(CSU_FORMA_URL, FALLBACK_PRAVNI_FORMY);
}

async function loadNace(): Promise<Record<string, string>> {
  return loadCiselnikFromCsv(CSU_NACE_URL, FALLBACK_NACE_ODDILY, (k) =>
    k.replace(/\s/g, "").replace(/\./g, "")
  );
}

async function loadOkresy(): Promise<Record<string, string>> {
  return loadCiselnikFromCsv(CSU_OKRESY_URL, FALLBACK_OKRESY, (k) =>
    k.replace(/\s/g, "")
  );
}

function isServer(): boolean {
  return typeof window === "undefined";
}

async function loadFromApi(): Promise<{
  pravniFormy: Record<string, string>;
  nace: Record<string, string>;
  okresy: Record<string, string>;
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
        const [forma, nace, okresy] = await Promise.all([
          loadPravniFormy(),
          loadNace(),
          loadOkresy(),
        ]);
        pravniFormyCache = forma;
        naceCache = nace;
        okresyCache = okresy;
      } else {
        const { pravniFormy, nace, okresy } = await loadFromApi();
        pravniFormyCache = pravniFormy;
        naceCache = nace;
        okresyCache = okresy;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn("[ciselniky] Load failed, using fallback:", msg);
      pravniFormyCache = FALLBACK_PRAVNI_FORMY;
      naceCache = FALLBACK_NACE_ODDILY;
      okresyCache = FALLBACK_OKRESY;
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

/** Returns a Promise that resolves when codebooks are loaded. */
async function ensureLoaded(): Promise<void> {
  if (pravniFormyCache && naceCache && okresyCache) return;
  await loadCiselniky();
}

export async function getPravniFormy(): Promise<Record<string, string>> {
  await ensureLoaded();
  return pravniFormyCache ?? FALLBACK_PRAVNI_FORMY;
}

export async function getNace(): Promise<Record<string, string>> {
  await ensureLoaded();
  return naceCache ?? FALLBACK_NACE_ODDILY;
}

/** District code pattern (OKRES_LAU, ČSÚ kodcis 109): CZ + 4 digits, e.g. CZ0100, CZ0201 */
export const OKRES_LAU_PATTERN = /^CZ\d{4}$/;

export async function getOkresy(): Promise<Record<string, string>> {
  await ensureLoaded();
  const raw = okresyCache ?? FALLBACK_OKRESY;
  const filtered = Object.entries(raw).filter(([kod]) =>
    OKRES_LAU_PATTERN.test(kod)
  );
  // Deduplicate by display name – ČSÚ data may have multiple codes for same district
  const seen = new Set<string>();
  const result: Record<string, string> = {};
  for (const [kod, nazev] of filtered.sort(([ka, a], [kb, b]) =>
    a.localeCompare(b) || ka.localeCompare(kb)
  )) {
    if (seen.has(nazev)) continue;
    seen.add(nazev);
    result[kod] = nazev;
  }
  return result;
}

export async function getPravniFormaText(kod: string | undefined): Promise<string> {
  if (!kod) return "—";
  const normalized = String(kod).trim();
  const map = await getPravniFormy();
  return map[normalized] ?? `${kod} (kód právní formy)`;
}

function normalizeNaceKod(kod: string): string {
  return String(kod).replace(/\s/g, "").replace(/\./g, "").trim();
}

/**
 * Tries hierarchical lookup: exact code, then 4-char, 3-char, 2-char, 1-char prefix.
 * E.g. 49410 → try 49410, 4941, 494, 49, 4.
 */
function findNaceParentText(normalized: string, map: Record<string, string>): string | undefined {
  if (map[normalized]) return map[normalized];
  for (let len = normalized.length - 1; len >= 1; len--) {
    const prefix = normalized.slice(0, len);
    if (map[prefix]) return map[prefix];
  }
  return undefined;
}

export async function getCzNaceText(kod: string | undefined): Promise<string> {
  if (!kod) return "—";
  const normalized = normalizeNaceKod(kod);
  if (!normalized) return "—";
  const map = await getNace();

  const text = findNaceParentText(normalized, map);
  if (text) return `${kod} – ${text}`;

  return `${kod} (obor činnosti)`;
}
