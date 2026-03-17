export default function CompaniesLoading() {
  return (
    <main className="flex min-h-[calc(100vh-3.5rem)]">
      <aside className="hidden w-64 shrink-0 border-r border-zinc-800 bg-zinc-950/50 p-4 lg:block" />
      <div className="flex flex-1 items-center justify-center p-8">
        <p className="text-sm text-zinc-500">Načítám seznam firem…</p>
      </div>
    </main>
  );
}
