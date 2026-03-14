"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { listCompanies } from "@/lib/api/companies";
import { buildFilterSearchParams } from "@/lib/utils/filter-params";
import { ObchodniJmenoDisplay } from "./CompanyDetailCard";
import Link from "next/link";

const PAGE_SIZE = 10;

/** District code pattern (OKRES_LAU, ČSÚ kodcis 109): CZ + 4 digits, e.g. CZ0100, CZ0201 */
const OKRES_LAU_PATTERN = /^CZ\d{4}$/;

function CompaniesPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [companies, setCompanies] = useState<
    Array<{ ico?: string; obchodniJmeno?: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<{
    obchodniJmeno: string;
    ico: string;
  } | null>(null);

  const [okresy, setOkresy] = useState<Record<string, string>>({});
  const [okreslau, setOkreslau] = useState("");
  const [obec, setObec] = useState("");
  const [psc, setPsc] = useState("");

  const filtersRef = useRef({ okreslau: "", obec: "", psc: "" });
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
      cursorParam: { obchodniJmeno: string; ico: string } | null,
      append: boolean,
      filterOverride?: { okreslau?: string; obec?: string; psc?: string }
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

  // Sync form state from URL and load companies when URL params change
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

  const handleLoadMore = () => {
    loadCompanies(cursor, true);
  };

  const handleApplyFilters = () => {
    const q = buildFilterSearchParams(filtersRef.current);
    router.replace(`/companies${q}`, { scroll: false });
  };

  const handleClearFilters = () => {
    setOkreslau("");
    setObec("");
    setPsc("");
    router.replace("/companies", { scroll: false });
  };

  if (loading && companies.length === 0) {
    return (
      <main className="flex min-h-[calc(100vh-3.5rem)]">
        <aside className="hidden w-64 shrink-0 border-r border-zinc-800 bg-zinc-950/50 p-4 lg:block" />
        <div className="flex flex-1 items-center justify-center p-8">
          <p className="text-sm text-zinc-500">Načítám seznam firem…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] flex-col lg:flex-row">
      <aside
        className="shrink-0 border-b border-zinc-800 bg-zinc-950/50 p-4 lg:w-64 lg:border-b-0 lg:border-r"
        aria-label="Filtry podle lokality sídla"
      >
        <h2 className="mb-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
          Lokalita sídla
        </h2>
        <div className="flex flex-col gap-4">
          <div>
            <label
              htmlFor="filter-okres"
              className="mb-1 block text-xs text-zinc-500"
            >
              Okres
            </label>
            <select
              id="filter-okres"
              value={okreslau}
              onChange={(e) => setOkreslau(e.target.value)}
              className="w-full rounded border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:border-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-600"
            >
              <option value="">Všechny okresy</option>
              {Object.entries(okresy)
                .filter(([kod]) => OKRES_LAU_PATTERN.test(kod))
                .sort(([, a], [, b]) => a.localeCompare(b))
                .map(([kod, nazev]) => (
                  <option key={kod} value={kod}>
                    {nazev}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="filter-obec"
              className="mb-1 block text-xs text-zinc-500"
            >
              Obec
            </label>
            <input
              id="filter-obec"
              type="text"
              value={obec}
              onChange={(e) => setObec(e.target.value)}
              placeholder="Částečná shoda"
              className="w-full rounded border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-600"
            />
          </div>
          <div>
            <label
              htmlFor="filter-psc"
              className="mb-1 block text-xs text-zinc-500"
            >
              PSČ
            </label>
            <input
              id="filter-psc"
              type="text"
              value={psc}
              onChange={(e) => setPsc(e.target.value)}
              placeholder="Prefix"
              className="w-full rounded border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-600"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleApplyFilters}
              className="rounded bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-white"
            >
              Filtrovat
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded border border-zinc-600 px-4 py-2 text-sm font-medium text-zinc-400 transition-colors hover:border-zinc-500 hover:text-zinc-300"
              >
                Zrušit
              </button>
            )}
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col p-4 sm:p-6 lg:min-w-0">
        <h1 className="mb-4 text-xl font-semibold tracking-tight text-zinc-100">
          Firmy
        </h1>

        {error && (
          <div className="mb-4 rounded-lg border border-red-900/50 bg-red-950/30 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {companies.length > 0 && (
          <ul className="space-y-1">
            {companies.map((company, index) => (
              <li key={`${company.ico ?? index}-${index}`}>
                <Link
                  href={
                    company.ico
                      ? `/companies/${company.ico}${buildFilterSearchParams(filtersRef.current)}`
                      : "#"
                  }
                  className="block rounded border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-zinc-100 transition-colors hover:border-zinc-700 hover:bg-zinc-800/50"
                >
                  <ObchodniJmenoDisplay raw={company.obchodniJmeno} />
                </Link>
              </li>
            ))}
          </ul>
        )}

        {companies.length === 0 && !loading && !error && (
          <p className="text-sm text-zinc-500">
            {hasActiveFilters
              ? "Žádné firmy nevyhovují zadaným filtrům."
              : "Žádné firmy k zobrazení. Spusťte "}
            {!hasActiveFilters && (
              <>
                <code className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-xs">
                  npm run sync:res
                </code>{" "}
                pro načtení dat z ČSU.
              </>
            )}
          </p>
        )}

        {hasMore && companies.length > 0 && (
          <div className="mt-6 flex justify-center">
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="rounded bg-zinc-100 px-5 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-white disabled:opacity-50"
            >
              {loadingMore ? "Načítám…" : "Načíst další"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default function CompaniesPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[calc(100vh-3.5rem)]">
          <aside className="hidden w-64 shrink-0 border-r border-zinc-800 bg-zinc-950/50 p-4 lg:block" />
          <div className="flex flex-1 items-center justify-center p-8">
            <p className="text-sm text-zinc-500">Načítám seznam firem…</p>
          </div>
        </main>
      }
    >
      <CompaniesPageContent />
    </Suspense>
  );
}
