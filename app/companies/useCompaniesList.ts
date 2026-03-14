"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { listCompanies } from "@/lib/api/companies";
import { buildFilterSearchParams } from "@/lib/utils/filter-params";

const PAGE_SIZE = 10;

export type CompanyListItem = { ico?: string; obchodniJmeno?: string };

export type Cursor = { obchodniJmeno: string; ico: string };

export type FilterValues = { okreslau: string; obec: string; psc: string };

export function useCompaniesList() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [companies, setCompanies] = useState<CompanyListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<Cursor | null>(null);

  const [okresy, setOkresy] = useState<Record<string, string>>({});
  const [okreslau, setOkreslau] = useState("");
  const [obec, setObec] = useState("");
  const [psc, setPsc] = useState("");

  const filtersRef = useRef<FilterValues>({ okreslau: "", obec: "", psc: "" });
  filtersRef.current = {
    okreslau: okreslau.trim() || "",
    obec: obec.trim() || "",
    psc: psc.trim() || "",
  };
  const hasActiveFilters =
    filtersRef.current.okreslau !== "" ||
    filtersRef.current.obec !== "" ||
    filtersRef.current.psc !== "";

  const loadCompanies = useCallback(
    async (
      cursorParam: Cursor | null,
      append: boolean,
      filterOverride?: FilterValues
    ) => {
      const f = filterOverride ?? filtersRef.current;
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const result = await listCompanies({
          limit: PAGE_SIZE,
          ...(cursorParam && {
            last_obchodniJmeno: cursorParam.obchodniJmeno,
            last_ico: cursorParam.ico,
          }),
          okreslau: f.okreslau || undefined,
          obec: f.obec || undefined,
          psc: f.psc || undefined,
        });
        const subjekty = result.subjekty ?? [];
        if (append) {
          setCompanies((prev) => [...prev, ...subjekty]);
        } else {
          setCompanies(subjekty);
        }
        setHasMore(subjekty.length === PAGE_SIZE);
        const last = subjekty[subjekty.length - 1];
        setCursor(
          last?.obchodniJmeno != null && last?.ico != null
            ? { obchodniJmeno: last.obchodniJmeno, ico: last.ico }
            : null
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : "Neznámá chyba");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    []
  );

  useEffect(() => {
    fetch("/api/ciselniky")
      .then((r) => r.json())
      .then((data) => setOkresy(data.okresy ?? {}))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const okreslauFromUrl = searchParams.get("okreslau") ?? "";
    const obecFromUrl = searchParams.get("obec") ?? "";
    const pscFromUrl = searchParams.get("psc") ?? "";
    setOkreslau(okreslauFromUrl);
    setObec(obecFromUrl);
    setPsc(pscFromUrl);
    loadCompanies(null, false, {
      okreslau: okreslauFromUrl,
      obec: obecFromUrl,
      psc: pscFromUrl,
    });
  }, [searchParams, loadCompanies]);

  const loadMore = useCallback(() => {
    loadCompanies(cursor, true);
  }, [cursor, loadCompanies]);

  const applyFilters = useCallback(() => {
    const q = buildFilterSearchParams(filtersRef.current);
    router.replace(`/companies${q}`, { scroll: false });
  }, [router]);

  const clearFilters = useCallback(() => {
    setOkreslau("");
    setObec("");
    setPsc("");
    router.replace("/companies", { scroll: false });
  }, [router]);

  return {
    companies,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    okresy,
    filters: { okreslau, obec, psc, setOkreslau, setObec, setPsc },
    hasActiveFilters,
    applyFilters,
    clearFilters,
    activeFiltersForLink: filtersRef.current,
  };
}
