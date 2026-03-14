import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <p className="mb-8 text-sm text-zinc-500">
        RES + ARES
      </p>
      <h1 className="mb-2 text-2xl font-semibold tracking-tight text-zinc-100">
        Vyhledávání firem
      </h1>
      <p className="mb-10 text-zinc-400">
        Prohlížeč firem z Registru ekonomických subjektů s detaily z ARES.
      </p>
      <Link
        href="/companies"
        className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-5 py-2.5 text-sm font-medium text-zinc-900 transition-colors hover:bg-white"
      >
        Zobrazit firmy
        <span aria-hidden>→</span>
      </Link>
    </main>
  );
}
