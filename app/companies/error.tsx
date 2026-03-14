"use client";

import Link from "next/link";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function CompaniesError({ error, reset }: ErrorProps) {
  return (
    <main className="flex min-h-[calc(100vh-3.5rem)]">
      <aside className="hidden w-64 shrink-0 border-r border-zinc-800 bg-zinc-950/50 p-4 lg:block" />
      <div className="flex flex-1 flex-col items-center justify-center p-8">
        <div className="w-full max-w-md rounded-lg border border-red-900/50 bg-red-950/30 p-6">
          <h2 className="text-lg font-semibold text-red-200">
            Chyba při načítání seznamu firem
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
              href="/"
              className="rounded border border-zinc-600 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
            >
              Domů
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
