import { NextRequest, NextResponse } from "next/server";
import { getPool } from "@/lib/db/postgres";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

/**
 * GET /api/companies - list companies from DB (RES sync)
 * Keyset pagination: limit, last_obchodniJmeno, last_ico (cursor for next page).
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

    const hasCursor = lastObchodniJmeno !== null && lastIco !== null;
    const result = hasCursor
      ? await pool.query(
          `SELECT ico, obchodni_jmeno FROM res_companies
           WHERE (obchodni_jmeno, ico) > ($1, $2)
           ORDER BY obchodni_jmeno, ico LIMIT $3`,
          [lastObchodniJmeno, lastIco, limit]
        )
      : await pool.query(
          `SELECT ico, obchodni_jmeno FROM res_companies
           ORDER BY obchodni_jmeno, ico LIMIT $1`,
          [limit]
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
