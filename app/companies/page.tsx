"use client";

import { Suspense } from "react";
import { buildFilterSearchParams } from "@/lib/utils/filter-params";
import { ObchodniJmenoDisplay } from "./CompanyDetailCard";
import { CompanyFiltersSidebar } from "./CompanyFiltersSidebar";
import { useCompaniesList } from "./useCompaniesList";
import Link from "next/link";

function CompaniesPageContent() {
  const {
    companies,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    okresy,
    filters,
    hasActiveFilters,
    applyFilters,
    clearFilters,
    activeFiltersForLink,
  } = useCompaniesList();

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
      <CompanyFiltersSidebar
        okresy={okresy}
        okreslau={filters.okreslau}
        obec={filters.obec}
        psc={filters.psc}
        onOkreslauChange={filters.setOkreslau}
        onObecChange={filters.setObec}
        onPscChange={filters.setPsc}
        hasActiveFilters={hasActiveFilters}
        onApplyFilters={applyFilters}
        onClearFilters={clearFilters}
      />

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
                      ? `/companies/${company.ico}${buildFilterSearchParams(activeFiltersForLink)}`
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
              onClick={loadMore}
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
