"use client";

import { OKRES_LAU_PATTERN } from "@/lib/data/ciselniky";

type CompanyFiltersSidebarProps = {
  okresy: Record<string, string>;
  okreslau: string;
  obec: string;
  psc: string;
  onOkreslauChange: (value: string) => void;
  onObecChange: (value: string) => void;
  onPscChange: (value: string) => void;
  hasActiveFilters: boolean;
  onApplyFilters: () => void;
  onClearFilters: () => void;
};

export function CompanyFiltersSidebar({
  okresy,
  okreslau,
  obec,
  psc,
  onOkreslauChange,
  onObecChange,
  onPscChange,
  hasActiveFilters,
  onApplyFilters,
  onClearFilters,
}: CompanyFiltersSidebarProps) {
  return (
    <aside
      className="shrink-0 border-b border-zinc-800 bg-zinc-950/50 p-4 lg:w-64 lg:border-b-0 lg:border-r"
      aria-label="Filtry podle lokality sídla"
    >
      <h2 className="mb-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
        Lokalita sídla
      </h2>
      <div className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="filter-okres"
            className="mb-1 block text-xs text-zinc-500"
          >
            Okres
          </label>
          <select
            id="filter-okres"
            value={okreslau}
            onChange={(e) => onOkreslauChange(e.target.value)}
            className="w-full rounded border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 focus:border-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-600"
          >
            <option value="">Všechny okresy</option>
            {Object.entries(okresy)
              .filter(([kod]) => OKRES_LAU_PATTERN.test(kod))
              .sort(([, a], [, b]) => a.localeCompare(b))
              .map(([kod, nazev]) => (
                <option key={kod} value={kod}>
                  {nazev}
                </option>
              ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="filter-obec"
            className="mb-1 block text-xs text-zinc-500"
          >
            Obec
          </label>
          <input
            id="filter-obec"
            type="text"
            value={obec}
            onChange={(e) => onObecChange(e.target.value)}
            placeholder="Částečná shoda"
            className="w-full rounded border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-600"
          />
        </div>
        <div>
          <label
            htmlFor="filter-psc"
            className="mb-1 block text-xs text-zinc-500"
          >
            PSČ
          </label>
          <input
            id="filter-psc"
            type="text"
            value={psc}
            onChange={(e) => onPscChange(e.target.value)}
            placeholder="Prefix"
            className="w-full rounded border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none focus:ring-1 focus:ring-zinc-600"
          />
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onApplyFilters}
            className="rounded bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-white"
          >
            Filtrovat
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="rounded border border-zinc-600 px-4 py-2 text-sm font-medium text-zinc-400 transition-colors hover:border-zinc-500 hover:text-zinc-300"
            >
              Zrušit
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
