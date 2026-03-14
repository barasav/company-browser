"use client";

import Link from "next/link";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function CompanyDetailError({ error, reset }: ErrorProps) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href="/companies"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-300"
      >
        <span aria-hidden>←</span>
        Zpět na seznam
      </Link>

      <div className="rounded-lg border border-red-900/50 bg-red-950/30 p-6">
        <h2 className="text-lg font-semibold text-red-200">
          Chyba při načítání detailu společnosti
        </h2>
        <p className="mt-2 text-sm text-red-300/90">
          {error.message || "Došlo k neočekávané chybě."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={reset}
            className="rounded bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-white"
          >
            Zkusit znovu
          </button>
          <Link
            href="/companies"
            className="rounded border border-zinc-600 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
          >
            Zpět na seznam
          </Link>
        </div>
      </div>
    </main>
  );
}
