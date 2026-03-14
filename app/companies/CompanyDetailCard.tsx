import Link from "next/link";
import {
  formatSidlo,
  formatClenStatutarnihoOrganu,
  parseObchodniJmeno,
} from "@/lib/utils/format";
import {
  getPravniFormaText,
  getCzNaceText,
} from "@/lib/data/ciselniky";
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
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
      <dt className="min-w-[10rem] shrink-0 text-sm font-medium text-zinc-500">
        {label}
      </dt>
      <dd
        className={
          mono ? "font-mono text-zinc-100" : "text-zinc-100"
        }
      >
        {value}
      </dd>
    </div>
  );
}

export function ObchodniJmenoDisplay({ raw }: { raw: string | undefined }) {
  const { name, suffix } = parseObchodniJmeno(raw ?? "—");
  return (
    <span className="inline-flex items-baseline gap-1">
      <span className="border-l-2 border-zinc-500 pl-2 font-semibold text-zinc-100">
        {name}
      </span>
      {suffix && (
        <span className="text-zinc-500">{suffix}</span>
      )}
    </span>
  );
}

interface CompanyDetailCardProps {
  company: CompanyDetail;
  showBackLink?: boolean;
}

export function CompanyDetailCard({ company, showBackLink = true }: CompanyDetailCardProps) {
  const adresaText = formatSidlo(company.sidlo) || "—";
  const czNaceKody = company.czNace ?? company.czNace2008 ?? [];

  return (
    <article className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/50">
      {/* Hero – business name + ICO */}
      <header className="border-b border-zinc-800 px-6 py-6 sm:px-8 sm:py-8">
        <h1 className="text-xl font-semibold leading-tight text-zinc-100 sm:text-2xl">
          <ObchodniJmenoDisplay raw={company.obchodniJmeno} />
        </h1>
        <p className="mt-2 inline-flex items-center gap-2">
          <span className="rounded bg-zinc-800 px-2.5 py-0.5 font-mono text-sm text-zinc-300">
            IČO {company.ico ?? "—"}
          </span>
          {showBackLink && company.ico && (
            <Link
              href={`/companies/${company.ico}`}
              className="text-sm text-zinc-500 transition-colors hover:text-zinc-300"
            >
              Otevřít detail →
            </Link>
          )}
        </p>
      </header>

      {/* Detail data */}
      <dl className="grid gap-4 px-6 py-6 sm:px-8 sm:py-8">
        <DetailRow label="IČO" value={company.ico ?? "—"} mono />
        <DetailRow
          label="Obchodní jméno"
          value={<ObchodniJmenoDisplay raw={company.obchodniJmeno} />}
        />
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
          <dt className="min-w-[10rem] shrink-0 text-sm font-medium text-zinc-500">
            Obor činnosti (CZ-NACE)
          </dt>
          <dd className="text-zinc-100">
            {czNaceKody.length > 0 ? (
              <ul className="list-inside list-disc space-y-1">
                {czNaceKody.map((kod, i) => (
                  <li key={i}>{getCzNaceText(kod)}</li>
                ))}
              </ul>
            ) : (
              "—"
            )}
          </dd>
        </div>
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
          <dt className="min-w-[10rem] shrink-0 text-sm font-medium text-zinc-500">
            Statutární orgán
          </dt>
          <dd className="text-zinc-100">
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
