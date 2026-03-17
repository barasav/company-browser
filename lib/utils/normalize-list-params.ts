/**
 * Shared normalization for company list params.
 * Single source for DEFAULT_LIMIT, MAX_LIMIT, param parsing, and validation.
 */

import {
  validateFilterParams,
  type ValidationError,
} from "@/lib/utils/validate-filter-params";

export const DEFAULT_LIMIT = 10;
export const MAX_LIMIT = 100;

export type CompanyListParams = {
  limit: number;
  last_obchodniJmeno?: string;
  last_ico?: string;
  okreslau?: string;
  obec?: string;
  psc?: string;
};

export type NormalizeListParamsInput = {
  limit?: string | number;
  last_obchodniJmeno?: string;
  last_ico?: string;
  okreslau?: string;
  obec?: string;
  psc?: string;
};

export type NormalizeListParamsResult = {
  params: CompanyListParams;
  validationErrors: ValidationError[];
};

/**
 * Parses and validates raw list params. Trims strings, clamps limit.
 * Returns normalized params and validation errors (empty if valid).
 */
export function normalizeListParams(
  input: NormalizeListParamsInput
): NormalizeListParamsResult {
  const limitRaw = input.limit;
  const parsed =
    typeof limitRaw === "number"
      ? limitRaw
      : parseInt(String(limitRaw ?? DEFAULT_LIMIT), 10);
  const limitParsed = Number.isNaN(parsed) ? DEFAULT_LIMIT : parsed;
  const limit = Math.min(MAX_LIMIT, Math.max(1, limitParsed));

  const lastObchodniJmeno = input.last_obchodniJmeno?.trim() || undefined;
  const lastIco = input.last_ico?.trim() || undefined;
  const okreslau = input.okreslau?.trim() || undefined;
  const obec = input.obec?.trim() || undefined;
  const psc = input.psc?.trim() || undefined;

  const validationErrors = validateFilterParams({
    okreslau,
    obec,
    psc,
    last_obchodniJmeno: lastObchodniJmeno,
    last_ico: lastIco,
  });

  const params: CompanyListParams = {
    limit,
    last_obchodniJmeno: lastObchodniJmeno ?? undefined,
    last_ico: lastIco ?? undefined,
    okreslau: okreslau ?? undefined,
    obec: obec ?? undefined,
    psc: psc ?? undefined,
  };

  return { params, validationErrors };
}
