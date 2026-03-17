import Link from "next/link";
import { ErrorCard } from "@/components/ErrorCard";

export default function CompaniesNotFound() {
  return (
    <main className="flex min-h-[calc(100vh-3.5rem)]">
      <aside className="hidden w-64 shrink-0 border-r border-zinc-800 bg-zinc-950/50 p-4 lg:block" />
      <div className="flex flex-1 flex-col items-center justify-center p-8">
        <ErrorCard
          variant="not-found"
          statusCode="404"
          title="Stránka nenalezena"
          description="Požadovaná stránka neexistuje nebo byla přesunuta."
          actions={
            <>
              <Link
                href="/companies"
                className="rounded bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-white"
              >
                Zpět na seznam
              </Link>
              <Link
                href="/"
                className="rounded border border-zinc-600 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-500 hover:text-zinc-100"
              >
                Domů
              </Link>
            </>
          }
        />
      </div>
    </main>
  );
}
