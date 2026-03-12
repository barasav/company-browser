import Link from "next/link";
import { notFound } from "next/navigation";
import { getCompanyDetail } from "@/lib/api/companies";
import { initCiselniky } from "@/lib/data/ciselniky";
import { CompanyDetailCard } from "../CompanyDetailCard";

interface PageProps {
  params: Promise<{ ico: string }>;
}

export default async function CompanyDetailPage({ params }: PageProps) {
  await initCiselniky();
  const { ico } = await params;
  let company;
  try {
    company = await getCompanyDetail(ico);
  } catch {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-100 to-zinc-50 p-6 dark:from-zinc-950 dark:to-zinc-900 sm:p-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <Link
          href="/companies"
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
