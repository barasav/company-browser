"use client";

import { useState, useEffect } from "react";
import { listCompanies } from "@/lib/api/companies";
import Link from "next/link";

const PAGE_SIZE = 10;

export default function CompaniesPage() {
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

  const loadCompanies = async (
    cursorParam: { obchodniJmeno: string; ico: string } | null,
    append: boolean
  ) => {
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
  };

  useEffect(() => {
    loadCompanies(null, false);
  }, []);

  const handleLoadMore = () => {
    loadCompanies(cursor, true);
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
                  href={company.ico ? `/companies/${company.ico}` : "#"}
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
            Žádné firmy k zobrazení. Spusťte{" "}
            <code className="rounded bg-zinc-200 px-1 dark:bg-zinc-700">
              npm run sync:res
            </code>{" "}
            pro načtení dat z ČSU.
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
