import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <main className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="mb-8 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">
          Company Browser
        </h1>
        <p className="mb-6 text-zinc-600 dark:text-zinc-400">
          Prohlížeč firem z Registru ekonomických subjektů (RES) s detaily z ARES.
        </p>
        <Link
          href="/companies"
          className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-6 py-3 font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Zobrazit seznam firem
          <span aria-hidden>→</span>
        </Link>
      </main>
    </div>
  );
}
