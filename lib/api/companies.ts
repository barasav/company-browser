/**
 * ARES API - Economic entities VR (detail by ICO)
 * https://ares.gov.cz/swagger-ui/#/ekonomicke-subjekty-vr
 */

import { parseAresVrResponse } from "@/lib/api/parse-ares-vr";
import type { CompanyDetail } from "@/lib/types/company";

export type { CompanyDetail };

/** IČO must be 1–8 digits (leading zeros allowed). */
function isValidIco(ico: string): boolean {
  const s = String(ico ?? "").trim();
  if (!s) return false;
  return /^\d{1,8}$/.test(s);
}

/**
 * Lists companies from our DB (RES sync).
 * Keyset pagination: pass last_obchodniJmeno and last_ico from the last item for next page.
 */
export async function listCompanies(params: {
  limit?: number;
  last_obchodniJmeno?: string;
  last_ico?: string;
}): Promise<{ subjekty: Array<{ ico?: string; obchodniJmeno?: string }> }> {
  const limit = params.limit ?? 10;
  let url = `/api/companies?limit=${limit}`;
  if (params.last_obchodniJmeno != null && params.last_ico != null) {
    url += `&last_obchodniJmeno=${encodeURIComponent(params.last_obchodniJmeno)}&last_ico=${encodeURIComponent(params.last_ico)}`;
  }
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

/**
 * Fetches economic entity detail from ARES ekonomicke-subjekty-vr.
 * Required param: ICO in path (8 digits, zero-padded).
 */
export async function getCompanyDetail(ico: string): Promise<CompanyDetail> {
  if (!isValidIco(ico)) {
    throw new Error(`Invalid ICO: ${ico}`);
  }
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
