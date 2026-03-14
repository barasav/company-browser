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
  items,
  mono = false,
}: {
  label: string;
  value?: React.ReactNode;
  items?: React.ReactNode[];
  mono?: boolean;
}) {
  let content: React.ReactNode;
  if (items && items.length > 0) {
    content = (
      <ul className="list-inside list-disc space-y-0.5 text-sm">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    );
  } else {
    content = value ?? "—";
  }
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-4">
      <dt className="min-w-[9rem] shrink-0 text-xs font-medium uppercase tracking-wider text-zinc-500">
        {label}
      </dt>
      <dd
        className={
          mono ? "font-mono text-sm text-zinc-100" : "text-sm text-zinc-100"
        }
      >
        {content}
      </dd>
    </div>
  );
}

export function ObchodniJmenoDisplay({ raw }: { raw: string | undefined }) {
  const { name, suffix } = parseObchodniJmeno(raw ?? "—");
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      <span className="border-l-2 border-zinc-500 pl-2 font-semibold text-zinc-100">
        {name}
      </span>
      {suffix && (
        <span className="text-sm italic text-zinc-500">{suffix}</span>
      )}
    </span>
  );
}

interface CompanyDetailCardProps {
  company: CompanyDetail;
  showBackLink?: boolean;
}

export async function CompanyDetailCard({ company, showBackLink = true }: CompanyDetailCardProps) {
  const adresaText = formatSidlo(company.sidlo) || "—";
  const czNaceKody = company.czNace ?? company.czNace2008 ?? [];
  const pravniFormaText = await getPravniFormaText(company.pravniForma);
  const czNaceTexts = await Promise.all(czNaceKody.map((kod) => getCzNaceText(kod)));

  return (
    <article className="rounded border border-zinc-800 bg-zinc-900/50">
      {/* Header – same visual language as list items */}
      <header className="border-b border-zinc-800 px-4 py-4 sm:px-5 sm:py-5">
        <h1 className="text-lg font-semibold leading-tight text-zinc-100 sm:text-xl">
          <ObchodniJmenoDisplay raw={company.obchodniJmeno} />
        </h1>
        <p className="mt-2 flex flex-wrap items-center gap-2">
          <span className="border-l-2 border-zinc-600 pl-2 font-mono text-sm text-zinc-400">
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

      {/* Detail data – same padding as list */}
      <dl className="grid gap-3 px-4 py-4 sm:px-5 sm:py-5">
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
        <DetailRow label="Právní forma" value={pravniFormaText} />
        <DetailRow label="Obor činnosti (CZ-NACE)" items={czNaceTexts} />
        <DetailRow
          label="Statutární orgán"
          items={(company.statutarniOrgan ?? []).map((clen) =>
            formatClenStatutarnihoOrganu(clen)
          )}
        />
      </dl>
    </article>
  );
}
