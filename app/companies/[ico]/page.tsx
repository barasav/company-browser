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
        <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
          <Link
            href={backHref}
            className="mb-6 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-300"
          >
            <span aria-hidden>←</span>
            Zpět na seznam
          </Link>

          <article className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900/50">
            <div className="px-6 py-8 sm:px-8">
              <p className="font-medium text-zinc-100">
                Společnost nebyla nalezena v rejstříku ARES.
              </p>
              <p className="mt-2 text-sm text-zinc-500">
                Pro IČO {ico} neexistují v rejstříku ARES žádné údaje.
              </p>
            </div>
          </article>
        </main>
      );
    }
    notFound();
  }

  const backHref = buildCompaniesListHref(
    filtersFromSearchParams(resolvedSearchParams)
  );

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <Link
        href={backHref}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-zinc-500 transition-colors hover:text-zinc-300"
      >
        <span aria-hidden>←</span>
        Zpět na seznam
      </Link>

      <CompanyDetailCard company={company} showBackLink={false} />
    </main>
  );
}
