/**
 * ARES API - Economic entities VR
 * https://ares.gov.cz/swagger-ui/#/ekonomicke-subjekty-vr
 *
 * Calls local Next.js API routes (/api/companies) which proxy to ARES.
 * This bypasses CORS restrictions when calling from the browser.
 */

import { parseAresVrResponse } from "@/lib/api/parse-ares-vr";
import type {
  AresCompany,
  AresCompanySearchParams,
  AresCompanySearchResult,
  CompanyDetail,
} from "@/lib/types/company";

export type {
  AresCompany,
  AresCompanySearchParams,
  AresCompanySearchResult,
  CompanyDetail,
};

/**
 * Searches for economic entities in ARES.
 * Supports search by business name (obchodniJmeno with * wildcard)
 * or by ICO (ico as array).
 */
export async function searchCompanies(
  params: AresCompanySearchParams
): Promise<AresCompanySearchResult> {
  const body = {
    obchodniJmeno: params.obchodniJmeno,
    ico: params.ico,
    start: params.start ?? 0,
    pocet: params.pocet ?? 20,
    razeni: [""],
  };

  const res = await fetch("/api/companies", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as { error?: string }).error ?? `ARES search failed: ${res.status} ${res.statusText}`
    );
  }

  return res.json();
}

const ARES_BASE = "https://ares.gov.cz/ekonomicke-subjekty-v-be/rest";

/**
 * Fetches economic entity detail from ARES ekonomicke-subjekty-vr.
 * Required param: ICO in path (8 digits, zero-padded).
 */
export async function getCompanyDetailFromAres(ico: string): Promise<CompanyDetail> {
  const paddedIco = String(ico).padStart(8, "0");

  const res = await fetch(`${ARES_BASE}/ekonomicke-subjekty-vr/${paddedIco}`);

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error(`Company with ICO ${ico} not found`);
    }
    throw new Error(
      `ARES detail failed: ${res.status} ${res.statusText}`
    );
  }

  const raw = await res.json();
  return parseAresVrResponse(raw);
}

/**
 * Fetches economic entity detail by ICO (calls local API route).
 */
export async function getCompanyDetail(ico: string): Promise<CompanyDetail> {
  const paddedIco = String(ico).padStart(8, "0");

  const res = await fetch(`/api/companies/${paddedIco}`);

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const message = (err as { error?: string }).error;
    if (res.status === 404 && message) {
      throw new Error(message);
    }
    throw new Error(
      message ?? `ARES detail failed: ${res.status} ${res.statusText}`
    );
  }

  return res.json();
}
