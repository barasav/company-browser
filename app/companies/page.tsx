import { getOkresy } from "@/lib/data/ciselniky";
import { listCompaniesFromDb, type CompanyListItem } from "@/lib/db/companies";
import { getCursorAndHasMore } from "@/lib/utils/company-list";
import {
  filtersFromSearchParams,
  toFilterDisplayValues,
} from "@/lib/utils/filter-params";
import { normalizeListParams } from "@/lib/utils/normalize-list-params";
import { GENERIC_USER_ERROR_MESSAGE } from "@/lib/utils/public-error";
import { CompaniesPageClient } from "@/app/companies/CompaniesPageClient";

const PAGE_SIZE = 10;

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

async function loadInitialData(searchParams: {
  [key: string]: string | string[] | undefined;
}) {
  const filters = filtersFromSearchParams(searchParams);
  const { params, validationErrors } = normalizeListParams({
    limit: PAGE_SIZE,
    okreslau: filters.okreslau,
    obec: filters.obec,
    psc: filters.psc,
  });

  let companiesResult: { subjekty: CompanyListItem[]; error?: string };
  if (validationErrors.length > 0) {
    companiesResult = {
      subjekty: [],
      error: "Invalid filter parameters",
    };
  } else {
    try {
      companiesResult = await listCompaniesFromDb(params);
    } catch (err) {
      console.error("[listCompaniesFromDb] Failed", { error: err });
      companiesResult = {
        subjekty: [],
        error: GENERIC_USER_ERROR_MESSAGE,
      };
    }
  }
  const okresy = getOkresy();
  const subjekty = companiesResult.subjekty;
  const { cursor, hasMore } = getCursorAndHasMore(subjekty, PAGE_SIZE);

  return {
    companies: subjekty as CompanyListItem[],
    cursor,
    hasMore,
    filters: toFilterDisplayValues(filters),
    okresy,
    error: companiesResult.error ?? null,
  };
}

export default async function CompaniesPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const initialData = await loadInitialData(resolvedSearchParams);

  return <CompaniesPageClient initialData={initialData} />;
}
