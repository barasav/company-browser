"use client";

import Link from "next/link";
import { ErrorCard } from "@/components/ErrorCard";
import { GENERIC_USER_ERROR_MESSAGE } from "@/lib/utils/public-error";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function CompanyDetailError({ reset }: ErrorProps) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href="/companies"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-300"
      >
        <span aria-hidden>←</span>
        Zpět na seznam
      </Link>

      <ErrorCard
        variant="error"
        className="max-w-none"
        title="Chyba při načítání detailu společnosti"
        description={GENERIC_USER_ERROR_MESSAGE}
        actions={
          <>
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
          </>
        }
      />
    </main>
  );
}
