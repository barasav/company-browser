import { NextRequest, NextResponse } from "next/server";
import { getPool } from "@/lib/db/postgres";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

/**
 * GET /api/companies - list companies from DB (RES sync)
 * Keyset pagination: limit, last_obchodniJmeno, last_ico (cursor for next page).
 * Location filters: okreslau (exact), obec (ILIKE), psc (prefix).
 */
export async function GET(request: NextRequest) {
  try {
    const pool = getPool();
    const { searchParams } = new URL(request.url);
    const limit = Math.min(
      MAX_LIMIT,
      Math.max(1, parseInt(searchParams.get("limit") ?? String(DEFAULT_LIMIT), 10) || DEFAULT_LIMIT)
    );
    const lastObchodniJmeno = searchParams.get("last_obchodniJmeno") ?? null;
    const lastIco = searchParams.get("last_ico") ?? null;
    const okreslau = searchParams.get("okreslau")?.trim() || null;
    const obec = searchParams.get("obec")?.trim() || null;
    const psc = searchParams.get("psc")?.trim() || null;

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

    const companies = (result.rows ?? []).map((r) => ({
      ico: r.ico,
      obchodniJmeno: r.obchodni_jmeno,
    }));

    return NextResponse.json({ subjekty: companies });
  } catch (err) {
    if (err instanceof Error && err.message.includes("Missing DATABASE_URL")) {
      return NextResponse.json(
        {
          error:
            "Database not configured. Set DATABASE_URL in .env.local, run the migration, then npm run sync:res",
        },
        { status: 503 }
      );
    }
    const msg = err instanceof Error ? err.message : String(err);
    console.error("GET /api/companies error:", msg);
    return NextResponse.json(
      { error: "Failed to fetch companies" },
      { status: 500 }
    );
  }
}
