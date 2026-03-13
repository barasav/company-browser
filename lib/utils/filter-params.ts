/**
 * Shared utilities for company list filter URL params (okreslau, obec, psc).
 */

export interface CompanyFilterParams {
  okreslau?: string;
  obec?: string;
  psc?: string;
}

/** Builds raw query string from filter params (e.g. "okreslau=Praha&obec=Brno"). */
export function buildFilterQueryString(f: CompanyFilterParams): string {
  const params = new URLSearchParams();
  if (f.okreslau) params.set("okreslau", f.okreslau);
  if (f.obec) params.set("obec", f.obec);
  if (f.psc) params.set("psc", f.psc);
  return params.toString();
}

/** Returns "?okreslau=...&obec=...&psc=..." or "" if no filters. Use for appending to paths. */
export function buildFilterSearchParams(f: CompanyFilterParams): string {
  const s = buildFilterQueryString(f);
  return s ? `?${s}` : "";
}

/** Returns /companies?params or /companies. Use for back link from detail page. */
export function buildCompaniesListHref(f: CompanyFilterParams): string {
  const s = buildFilterQueryString(f);
  return s ? `/companies?${s}` : "/companies";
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
