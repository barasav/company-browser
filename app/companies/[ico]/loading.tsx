export default function CompanyDetailLoading() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-center py-24">
        <div
          className="h-10 w-10 animate-spin rounded-full border-2 border-zinc-600 border-t-zinc-300"
          aria-label="Načítání"
        />
      </div>
    </main>
  );
}
