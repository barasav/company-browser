/**
 * Shared utilities for company list filter URL params (okreslau, obec, psc).
 */

export interface CompanyFilterParams {
  okreslau?: string;
  obec?: string;
  psc?: string;
}

export type FilterParamsFormat = "query" | "search" | "href";

export interface BuildFilterParamsOptions {
  format?: FilterParamsFormat;
  basePath?: string;
}

/**
 * Serializes filter params to query string with optional format.
 * - query: raw "okreslau=Praha&obec=Brno"
 * - search: "?okreslau=..." or "" if no filters (for appending to paths)
 * - href: "/companies?..." or "/companies" (basePath defaults to "/companies")
 */
export function buildFilterParams(
  f: CompanyFilterParams,
  options?: BuildFilterParamsOptions
): string {
  const params = new URLSearchParams();
  if (f.okreslau) params.set("okreslau", f.okreslau);
  if (f.obec) params.set("obec", f.obec);
  if (f.psc) params.set("psc", f.psc);
  const qs = params.toString();

  const format = options?.format ?? "query";
  if (format === "query") return qs;
  if (format === "search") return qs ? `?${qs}` : "";
  if (format === "href") {
    const path = options?.basePath ?? "/companies";
    return qs ? `${path}?${qs}` : path;
  }
  return qs;
}

/** Extracts filter params from Next.js page searchParams. */
export function filtersFromSearchParams(
  sp: { [key: string]: string | string[] | undefined }
): CompanyFilterParams {
  const s = (v: string | string[] | undefined) =>
    typeof v === "string" && v ? v : undefined;
  return {
    okreslau: s(sp.okreslau),
    obec: s(sp.obec),
    psc: s(sp.psc),
  };
}

/** Converts optional filter params to required strings (empty for undefined). */
export function toFilterDisplayValues(
  p: CompanyFilterParams
): { okreslau: string; obec: string; psc: string } {
  return {
    okreslau: p.okreslau ?? "",
    obec: p.obec ?? "",
    psc: p.psc ?? "",
  };
}
