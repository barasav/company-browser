import Link from "next/link";
import { notFound } from "next/navigation";
import { getCompanyDetail, CompanyNotFoundError } from "@/lib/api/companies";
import { initCiselniky } from "@/lib/data/ciselniky";
import {
  buildCompaniesListHref,
  filtersFromSearchParams,
} from "@/lib/utils/filter-params";
import { CompanyDetailCard } from "../CompanyDetailCard";

interface PageProps {
  params: Promise<{ ico: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function CompanyDetailPage({ params, searchParams }: PageProps) {
  await initCiselniky();
  const { ico } = await params;
  const resolvedSearchParams = await searchParams;
  let company;
  try {
    company = await getCompanyDetail(ico);
  } catch (err) {
    if (err instanceof CompanyNotFoundError) {
      const backHref = buildCompaniesListHref(
        filtersFromSearchParams(resolvedSearchParams)
      );
      return (
        <div className="min-h-screen bg-gradient-to-b from-zinc-100 to-zinc-50 p-6 dark:from-zinc-950 dark:to-zinc-900 sm:p-8">
          <div className="mx-auto max-w-2xl space-y-6">
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <span aria-hidden>←</span>
              Zpět na seznam
            </Link>

            <article className="overflow-hidden rounded-xl border border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <div className="px-6 py-8 sm:px-8 sm:py-10">
                <p className="text-lg font-medium text-zinc-900 dark:text-zinc-100">
                  Společnost nebyla nalezena v rejstříku ARES.
                </p>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  Pro IČO {ico} neexistují v rejstříku ARES žádné údaje. Zkontrolujte správnost
                  identifikačního čísla.
                </p>
              </div>
            </article>
          </div>
        </div>
      );
    }
    notFound();
  }

  const backHref = buildCompaniesListHref(
    filtersFromSearchParams(resolvedSearchParams)
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-100 to-zinc-50 p-6 dark:from-zinc-950 dark:to-zinc-900 sm:p-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <span aria-hidden>←</span>
          Zpět na seznam
        </Link>

        <CompanyDetailCard company={company} showBackLink={false} />
      </div>
    </div>
  );
}
