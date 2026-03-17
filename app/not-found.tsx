import Link from "next/link";
import { ErrorCard } from "@/components/ErrorCard";

export default function NotFound() {
  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-4 py-12">
      <ErrorCard
        variant="not-found"
        statusCode="404"
        title="Stránka nenalezena"
        description="Požadovaná stránka neexistuje nebo byla přesunuta."
        actions={
          <>
            <Link
              href="/"
              className="rounded bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-white"
            >
              Domů
            </Link>
            <Link
              href="/companies"
              className="rounded border border-zinc-600 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
            >
              Firmy
            </Link>
          </>
        }
      />
    </main>
  );
}
