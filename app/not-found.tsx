import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-4 py-12">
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
        </div>
      </div>
    </main>
  );
}
