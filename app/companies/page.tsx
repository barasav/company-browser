"use client";

import { useState } from "react";
import {
  searchCompanies,
  getCompanyDetail,
  type AresCompanySearchResult,
  type CompanyDetail,
} from "@/lib/api/companies";
import { CompanyDetailCard } from "./CompanyDetailCard";

export default function CompaniesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [icoQuery, setIcoQuery] = useState("");
  const [searchResult, setSearchResult] = useState<AresCompanySearchResult | null>(
    null
  );
  const [detailResult, setDetailResult] = useState<CompanyDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    setError(null);
    setSearchResult(null);
    setLoading(true);
    try {
      const result = await searchCompanies({
        obchodniJmeno: searchQuery || undefined,
        ico: icoQuery ? [icoQuery] : undefined,
        pocet: 10,
      });
      setSearchResult(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Neznámá chyba");
    } finally {
      setLoading(false);
    }
  };

  const handleGetDetail = async () => {
    if (!icoQuery.trim()) return;
    setError(null);
    setDetailResult(null);
    setLoading(true);
    try {
      const result = await getCompanyDetail(icoQuery.trim());
      setDetailResult(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Neznámá chyba");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-8 dark:bg-zinc-950">
      <div className="mx-auto max-w-2xl space-y-8">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
          ARES API – test
        </h1>

        {/* Search */}
        <section className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-lg font-medium text-zinc-800 dark:text-zinc-200">
            Vyhledání (searchCompanies)
          </h2>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="Obchodní jméno (např. D-SOFT*)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
            <input
              type="text"
              placeholder="IČO (např. 26500604)"
              value={icoQuery}
              onChange={(e) => setIcoQuery(e.target.value)}
              className="rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="rounded bg-zinc-900 px-4 py-2 text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Vyhledat
            </button>
          </div>
        </section>

        {/* Detail by ICO */}
        <section className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-lg font-medium text-zinc-800 dark:text-zinc-200">
            Detail subjektu (getCompanyDetail)
          </h2>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              placeholder="IČO (např. 00006947)"
              value={icoQuery}
              onChange={(e) => setIcoQuery(e.target.value)}
              className="rounded border border-zinc-300 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
            <button
              onClick={handleGetDetail}
              disabled={loading}
              className="rounded bg-zinc-900 px-4 py-2 text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Načíst detail
            </button>
          </div>
        </section>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        {loading && (
          <p className="text-zinc-500 dark:text-zinc-400">Načítám…</p>
        )}

        {searchResult && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="mb-4 text-lg font-medium text-zinc-800 dark:text-zinc-200">
              Výsledek vyhledání
            </h2>
            <pre className="overflow-auto rounded bg-zinc-100 p-4 text-sm dark:bg-zinc-800 dark:text-zinc-200">
              {JSON.stringify(searchResult, null, 2)}
            </pre>
          </section>
        )}

        {detailResult && (
          <section>
            <h2 className="mb-4 text-lg font-medium text-zinc-800 dark:text-zinc-200">
              Detail subjektu
            </h2>
            <CompanyDetailCard company={detailResult} showBackLink />
          </section>
        )}
      </div>
    </div>
  );
}
