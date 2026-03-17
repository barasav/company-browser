/**
 * Server-side company list query.
 * Shared by API route and Server Components.
 */

import { getPool } from "@/lib/db/postgres";
import {
  type CompanyListItem,
  getCursorAndHasMore,
} from "@/lib/utils/company-list";
import type { CompanyListParams } from "@/lib/utils/normalize-list-params";

export type { CompanyListItem };
export { getCursorAndHasMore };
export type { CompanyListParams };

export async function listCompaniesFromDb(
  params: CompanyListParams
): Promise<{ subjekty: CompanyListItem[] }> {
  const pool = getPool();
  const limit = params.limit;
  const lastObchodniJmeno = params.last_obchodniJmeno?.trim() || null;
  const lastIco = params.last_ico?.trim() || null;
  const okreslau = params.okreslau?.trim() || null;
  const obec = params.obec?.trim() || null;
  const psc = params.psc?.trim() || null;

  const whereParts: string[] = [];
  const values: unknown[] = [];
  let paramIndex = 1;

  if (okreslau) {
    whereParts.push(`okreslau = $${paramIndex}`);
    values.push(okreslau);
    paramIndex++;
  }
  if (obec) {
    whereParts.push(`obec_text ILIKE $${paramIndex}`);
    values.push(`%${obec}%`);
    paramIndex++;
  }
  if (psc) {
    whereParts.push(`psc LIKE $${paramIndex}`);
    values.push(`${psc}%`);
    paramIndex++;
  }

  const hasCursor = lastObchodniJmeno !== null && lastIco !== null;
  if (hasCursor) {
    whereParts.push(`(obchodni_jmeno, ico) > ($${paramIndex}, $${paramIndex + 1})`);
    values.push(lastObchodniJmeno, lastIco);
    paramIndex += 2;
  }

  values.push(limit);
  const whereClause =
    whereParts.length > 0 ? `WHERE ${whereParts.join(" AND ")}` : "";

  const result = await pool.query(
    `SELECT ico, obchodni_jmeno FROM res_companies
     ${whereClause}
     ORDER BY obchodni_jmeno, ico LIMIT $${paramIndex}`,
    values
  );

  const subjekty = (result.rows ?? []).map((r) => ({
    ico: r.ico,
    obchodniJmeno: r.obchodni_jmeno,
  }));

  return { subjekty };
}
