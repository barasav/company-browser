"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { listCompanies } from "@/lib/api/companies";
import { buildFilterParams } from "@/lib/utils/filter-params";
import { GENERIC_USER_ERROR_MESSAGE } from "@/lib/utils/public-error";
import {
  type CompanyListItem,
  type Cursor,
  getCursorAndHasMore,
} from "@/lib/utils/company-list";

const PAGE_SIZE = 10;

export type { CompanyListItem, Cursor };

export type FilterValues = { okreslau: string; obec: string; psc: string };

export type UseCompaniesListInitialData = {
  companies: CompanyListItem[];
  cursor: Cursor | null;
  hasMore: boolean;
  filters: FilterValues;
  okresy: Record<string, string>;
  error?: string | null;
};

/** URL-driven list: filters from searchParams (server render), client only handles loadMore. */
export function useCompaniesList(initialData: UseCompaniesListInitialData) {
  const router = useRouter();

  const [companies, setCompanies] = useState<CompanyListItem[]>(
    initialData.companies
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(
    initialData.error ?? null
  );
  const [hasMore, setHasMore] = useState(initialData.hasMore);

  const [okreslau, setOkreslau] = useState(initialData.filters.okreslau);
  const [obec, setObec] = useState(initialData.filters.obec);
  const [psc, setPsc] = useState(initialData.filters.psc);

  const cursorRef = useRef<Cursor | null>(initialData.cursor);

  const trimmedFilters: FilterValues = {
    okreslau: okreslau.trim() || "",
    obec: obec.trim() || "",
    psc: psc.trim() || "",
  };
  const hasActiveFilters =
    trimmedFilters.okreslau !== "" ||
    trimmedFilters.obec !== "" ||
    trimmedFilters.psc !== "";

  const loadMore = useCallback(async () => {
    const c = cursorRef.current;
    if (!c) return;
    setLoadingMore(true);
    setError(null);
    const f = initialData.filters;
    try {
      const result = await listCompanies({
        limit: PAGE_SIZE,
        last_obchodniJmeno: c.obchodniJmeno,
        last_ico: c.ico,
        okreslau: f.okreslau?.trim() || undefined,
        obec: f.obec?.trim() || undefined,
        psc: f.psc?.trim() || undefined,
      });
      const subjekty = result.subjekty ?? [];
      const { cursor: nextCursor, hasMore: nextHasMore } = getCursorAndHasMore(
        subjekty,
        PAGE_SIZE
      );
      setCompanies((prev) => [...prev, ...subjekty]);
      setHasMore(nextHasMore);
      cursorRef.current = nextCursor;
    } catch (e) {
      setError(GENERIC_USER_ERROR_MESSAGE);
    } finally {
      setLoadingMore(false);
    }
  }, [initialData.filters.okreslau, initialData.filters.obec, initialData.filters.psc]);

  const applyFilters = useCallback(() => {
    router.replace(`/companies${buildFilterParams(trimmedFilters, { format: "search" })}`, {
      scroll: false,
    });
  }, [router, okreslau, obec, psc]);

  const clearFilters = useCallback(() => {
    setOkreslau("");
    setObec("");
    setPsc("");
    router.replace("/companies", { scroll: false });
  }, [router]);

  // Sync when initialData changes (e.g. after router.replace with new filters)
  useEffect(() => {
    setCompanies(initialData.companies);
    setHasMore(initialData.hasMore);
    cursorRef.current = initialData.cursor;
    setOkreslau(initialData.filters.okreslau);
    setObec(initialData.filters.obec);
    setPsc(initialData.filters.psc);
    setError(initialData.error ?? null);
  }, [
    initialData.companies,
    initialData.cursor,
    initialData.hasMore,
    initialData.filters.okreslau,
    initialData.filters.obec,
    initialData.filters.psc,
    initialData.error,
  ]);

  return {
    companies,
    loadingMore,
    error,
    hasMore,
    loadMore,
    okresy: initialData.okresy,
    filters: { okreslau, obec, psc, setOkreslau, setObec, setPsc },
    hasActiveFilters,
    applyFilters,
    clearFilters,
    activeFiltersForLink: trimmedFilters,
  };
}
