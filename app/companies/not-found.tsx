import Link from "next/link";

export default function CompaniesNotFound() {
  return (
    <main className="flex min-h-[calc(100vh-3.5rem)]">
      <aside className="hidden w-64 shrink-0 border-r border-zinc-800 bg-zinc-950/50 p-4 lg:block" />
      <div className="flex flex-1 flex-col items-center justify-center p-8">
        <div className="w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-900/50 p-8 text-center">
          <p className="text-6xl font-semibold tabular-nums text-zinc-500">404</p>
          <h1 className="mt-4 text-xl font-semibold text-zinc-100">
            Stránka nenalezena
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Požadovaná stránka neexistuje nebo byla přesunuta.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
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
          </div>
        </div>
      </div>
    </main>
  );
}
