/**
 * ARES API - Economic entities VR (detail by ICO)
 * https://ares.gov.cz/swagger-ui/#/ekonomicke-subjekty-vr
 *
 * Fallback: ekonomicke-subjekty/vyhledat (aggregates RES, RZP, ROS, VR)
 * when VR returns 404 (company not in commercial register).
 */

import { getApiBaseUrl } from "@/lib/api/base-url";
import { parseAresVrResponse } from "@/lib/api/parse-ares-vr";
import { parseAresVyhledatResponse } from "@/lib/api/parse-ares-vyhledat";
import type { CompanyDetail } from "@/lib/types/company";

export type { CompanyDetail };

/** Thrown when company is not found in ARES (VR 404 and vyhledat returns empty). */
export class CompanyNotFoundError extends Error {
  constructor(ico: string) {
    super(`Company with ICO ${ico} not found`);
    this.name = "CompanyNotFoundError";
  }
}

/** IČO must be 1–8 digits (leading zeros allowed). */
function isValidIco(ico: string): boolean {
  const s = String(ico ?? "").trim();
  if (!s) return false;
  return /^\d{1,8}$/.test(s);
}

/**
 * Lists companies from our DB (RES sync).
 * Keyset pagination: pass last_obchodniJmeno and last_ico from the last item for next page.
 * Location filters: okreslau (exact), obec (partial), psc (prefix).
 */
export async function listCompanies(params: {
  limit?: number;
  last_obchodniJmeno?: string;
  last_ico?: string;
  okreslau?: string;
  obec?: string;
  psc?: string;
}): Promise<{ subjekty: Array<{ ico?: string; obchodniJmeno?: string }> }> {
  const limit = params.limit ?? 10;
  const searchParams = new URLSearchParams({ limit: String(limit) });
  if (params.last_obchodniJmeno != null && params.last_ico != null) {
    searchParams.set("last_obchodniJmeno", params.last_obchodniJmeno);
    searchParams.set("last_ico", params.last_ico);
  }
  if (params.okreslau) searchParams.set("okreslau", params.okreslau);
  if (params.obec) searchParams.set("obec", params.obec);
  if (params.psc) searchParams.set("psc", params.psc);
  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}/api/companies?${searchParams.toString()}`;
  const res = await fetch(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as { error?: string }).error ?? `List failed: ${res.status} ${res.statusText}`
    );
  }
  return res.json();
}

const ARES_BASE = "https://ares.gov.cz/ekonomicke-subjekty-v-be/rest";
const ARES_TIMEOUT_MS = 15_000;

/** Fetches vyhledat API by ICO (padded 8-digit string). */
async function fetchVyhledatByIco(ico: string): Promise<Response> {
  return fetchWithTimeout(
    `${ARES_BASE}/ekonomicke-subjekty/vyhledat`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ico: [ico], start: 0, pocet: 1 }),
    }
  );
}

/** fetch with AbortController timeout to avoid hanging on ARES outages */
async function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeoutMs?: number } = {}
): Promise<Response> {
  const { timeoutMs = ARES_TIMEOUT_MS, ...init } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    return res;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`ARES request timed out after ${timeoutMs}ms`);
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

/** Fetches company from vyhledat API. Throws on error or empty result. */
async function fetchCompanyFromVyhledat(
  paddedIco: string,
  ico: string
): Promise<CompanyDetail> {
  const res = await fetchVyhledatByIco(paddedIco);
  if (!res.ok) {
    throw new Error(`ARES vyhledat failed: ${res.status} ${res.statusText}`);
  }
  const raw = await res.json();
  const subjekty = raw.ekonomickeSubjekty ?? [];
  if (subjekty.length === 0) {
    throw new CompanyNotFoundError(ico);
  }
  return parseAresVyhledatResponse(raw);
}

/** VR does not return czNace; supplements detail from vyhledat when available. */
async function supplementDetailWithCzNaceFromVyhledat(
  detail: CompanyDetail,
  paddedIco: string
): Promise<CompanyDetail> {
  const res = await fetchVyhledatByIco(paddedIco);
  if (!res.ok) return detail;
  const raw = await res.json();
  const subjekt = raw.ekonomickeSubjekty?.[0];
  if (!subjekt) return detail;
  const czNace = subjekt.czNace?.length ? subjekt.czNace : undefined;
  const czNace2008 = subjekt.czNace2008?.length ? subjekt.czNace2008 : undefined;
  if (!czNace && !czNace2008) return detail;
  return {
    ...detail,
    czNace: czNace ?? detail.czNace,
    czNace2008: czNace2008 ?? detail.czNace2008,
  };
}

/**
 * Fetches economic entity detail from ARES.
 * Tries VR endpoint first (includes statutarniOrgan). On 404, falls back to
 * vyhledat endpoint (aggregates RES, RZP, ROS, VR – no statutarniOrgan).
 *
 * VR API does not include CZ-NACE codes (only predmetPodnikani text).
 * When VR succeeds, we also fetch vyhledat to supplement czNace/czNace2008.
 */
export async function getCompanyDetail(ico: string): Promise<CompanyDetail> {
  if (!isValidIco(ico)) {
    throw new Error(`Invalid ICO: ${ico}`);
  }
  const paddedIco = String(ico).padStart(8, "0");
  const vrRes = await fetchWithTimeout(
    `${ARES_BASE}/ekonomicke-subjekty-vr/${paddedIco}`
  );

  if (vrRes.ok) {
    const raw = await vrRes.json();
    const detail = parseAresVrResponse(raw);
    return supplementDetailWithCzNaceFromVyhledat(detail, paddedIco);
  }

  if (vrRes.status === 404) {
    return fetchCompanyFromVyhledat(paddedIco, ico);
  }

  throw new Error(`ARES detail failed: ${vrRes.status} ${vrRes.statusText}`);
}
