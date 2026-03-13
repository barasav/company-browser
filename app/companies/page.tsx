"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { listCompanies } from "@/lib/api/companies";
import { buildFilterSearchParams } from "@/lib/utils/filter-params";
import Link from "next/link";

const PAGE_SIZE = 10;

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
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <p className="text-zinc-500 dark:text-zinc-400">
          Načítám seznam firem…
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <main className="mx-auto max-w-2xl px-6 py-12">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <span aria-hidden>←</span>
          Domů
        </Link>
        <h1 className="mb-8 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
          Seznam firem
        </h1>

        <section
          className="mb-8 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
          aria-label="Filtry podle lokality sídla"
        >
          <h2 className="mb-4 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Lokalita sídla
          </h2>
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
            <div className="flex-1 min-w-0 sm:min-w-[180px]">
              <label
                htmlFor="filter-okres"
                className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400"
              >
                Okres
              </label>
              <select
                id="filter-okres"
                value={okreslau}
                onChange={(e) => setOkreslau(e.target.value)}
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
              >
                <option value="">— Všechny okresy —</option>
                {Object.entries(okresy)
                  .sort(([, a], [, b]) => a.localeCompare(b))
                  .map(([kod, nazev]) => (
                    <option key={kod} value={kod}>
                      {nazev}
                    </option>
                  ))}
              </select>
            </div>
            <div className="flex-1 min-w-0 sm:min-w-[160px]">
              <label
                htmlFor="filter-obec"
                className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400"
              >
                Obec
              </label>
              <input
                id="filter-obec"
                type="text"
                value={obec}
                onChange={(e) => setObec(e.target.value)}
                placeholder="Částečná shoda"
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
            </div>
            <div className="w-28">
              <label
                htmlFor="filter-psc"
                className="mb-1 block text-xs text-zinc-500 dark:text-zinc-400"
              >
                PSČ
              </label>
              <input
                id="filter-psc"
                type="text"
                value={psc}
                onChange={(e) => setPsc(e.target.value)}
                placeholder="Prefix"
                className="w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleApplyFilters}
                className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Filtrovat
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Zrušit filtry
                </button>
              )}
            </div>
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        {companies.length > 0 && (
          <ul className="space-y-2">
            {companies.map((company, index) => (
              <li key={`${company.ico ?? index}-${index}`}>
                <Link
                  href={
                    company.ico
                      ? `/companies/${company.ico}${buildFilterSearchParams(filtersRef.current)}`
                      : "#"
                  }
                  className="block rounded-lg border border-zinc-200 bg-white px-4 py-3 text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                >
                  {company.obchodniJmeno ?? "—"}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {companies.length === 0 && !loading && !error && (
          <p className="text-zinc-500 dark:text-zinc-400">
            {hasActiveFilters
              ? "Žádné firmy nevyhovují zadaným filtrům."
              : "Žádné firmy k zobrazení. Spusťte "}
            {!hasActiveFilters && (
              <>
                <code className="rounded bg-zinc-200 px-1 dark:bg-zinc-700">
                  npm run sync:res
                </code>{" "}
                pro načtení dat z ČSU.
              </>
            )}
          </p>
        )}

        {hasMore && companies.length > 0 && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="rounded-lg bg-zinc-900 px-6 py-3 font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {loadingMore ? "Načítám…" : "Načíst další"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default function CompaniesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
          <p className="text-zinc-500 dark:text-zinc-400">
            Načítám seznam firem…
          </p>
        </div>
      }
    >
      <CompaniesPageContent />
    </Suspense>
  );
}
