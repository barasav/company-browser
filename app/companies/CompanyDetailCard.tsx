import Link from "next/link";
import {
  formatSidlo,
  formatClenStatutarnihoOrganu,
} from "@/lib/utils/format";
import { getPravniFormaText } from "@/lib/data/pravni-formy";
import { getCzNaceText } from "@/lib/data/cz-nace";
import type { CompanyDetail } from "@/lib/types/company";

function formatDate(iso: string | undefined): string {
  if (!iso) return "—";
  try {
    const [y, m, d] = iso.split("-");
    return `${d}. ${m}. ${y}`;
  } catch {
    return iso;
  }
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
      <dt className="min-w-[10rem] shrink-0 text-sm font-medium text-zinc-500 dark:text-zinc-400">
        {label}
      </dt>
      <dd
        className={
          mono
            ? "font-mono text-zinc-900 dark:text-zinc-100"
            : "text-zinc-900 dark:text-zinc-100"
        }
      >
        {value}
      </dd>
    </div>
  );
}

interface CompanyDetailCardProps {
  company: CompanyDetail;
  showBackLink?: boolean;
}

export function CompanyDetailCard({ company, showBackLink = true }: CompanyDetailCardProps) {
  const adresaText = formatSidlo(company.sidlo) || "—";

  return (
    <article className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      {/* Hero – business name + ICO */}
      <header className="border-b border-zinc-200 bg-zinc-50/80 px-6 py-6 dark:border-zinc-800 dark:bg-zinc-900/50 sm:px-8 sm:py-8">
        <h1 className="text-xl font-semibold leading-tight text-zinc-900 dark:text-zinc-100 sm:text-2xl">
          {company.obchodniJmeno ?? "—"}
        </h1>
        <p className="mt-2 inline-flex items-center gap-2">
          <span className="rounded-md bg-zinc-200 px-2.5 py-0.5 font-mono text-sm font-medium text-zinc-700 dark:bg-zinc-700 dark:text-zinc-200">
            IČO {company.ico ?? "—"}
          </span>
          {showBackLink && company.ico && (
            <Link
              href={`/companies/${company.ico}`}
              className="text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Otevřít detail →
            </Link>
          )}
        </p>
      </header>

      {/* Detail data */}
      <dl className="grid gap-4 px-6 py-6 sm:grid-cols-1 sm:px-8 sm:py-8">
        <DetailRow label="IČO" value={company.ico ?? "—"} mono />
        <DetailRow label="Obchodní jméno" value={company.obchodniJmeno ?? "—"} />
        <DetailRow label="Sídlo" value={adresaText} />
        <DetailRow label="Datum vzniku" value={formatDate(company.datumVzniku)} />
        <DetailRow
          label="Datum aktualizace"
          value={formatDate(company.datumAktualizace)}
        />
        <DetailRow label="DIČ" value={company.dic ?? "—"} mono />
        <DetailRow
          label="Právní forma"
          value={getPravniFormaText(company.pravniForma)}
        />
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
          <dt className="min-w-[10rem] shrink-0 text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Obor činnosti (CZ-NACE)
          </dt>
          <dd className="text-zinc-900 dark:text-zinc-100">
            {(company.czNace ?? company.czNace2008 ?? []).length > 0 ? (
              <ul className="list-inside list-disc space-y-1">
                {(company.czNace ?? company.czNace2008 ?? []).map((kod, i) => (
                  <li key={i}>{getCzNaceText(kod)}</li>
                ))}
              </ul>
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
          <dt className="min-w-[10rem] shrink-0 text-sm font-medium text-zinc-500 dark:text-zinc-400">
            Statutární orgán
          </dt>
          <dd className="text-zinc-900 dark:text-zinc-100">
            {(company.statutarniOrgan ?? []).length > 0 ? (
              <ul className="list-inside list-disc space-y-1">
                {(company.statutarniOrgan ?? []).map((clen, i) => (
                  <li key={i}>{formatClenStatutarnihoOrganu(clen)}</li>
                ))}
              </ul>
            ) : (
              "—"
            )}
          </dd>
        </div>
      </dl>
    </article>
  );
}
