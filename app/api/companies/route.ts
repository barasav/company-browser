import { NextRequest, NextResponse } from "next/server";
import { listCompaniesFromDb } from "@/lib/db/companies";
import { normalizeListParams } from "@/lib/utils/normalize-list-params";
import { GENERIC_USER_ERROR_MESSAGE } from "@/lib/utils/public-error";

/**
 * GET /api/companies - list companies from DB (RES sync)
 * Keyset pagination: limit, last_obchodniJmeno, last_ico (cursor for next page).
 * Location filters: okreslau (exact), obec (ILIKE), psc (prefix).
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = {
      limit: searchParams.get("limit") ?? undefined,
      last_obchodniJmeno: searchParams.get("last_obchodniJmeno") ?? undefined,
      last_ico: searchParams.get("last_ico") ?? undefined,
      okreslau: searchParams.get("okreslau") ?? undefined,
      obec: searchParams.get("obec") ?? undefined,
      psc: searchParams.get("psc") ?? undefined,
    };

    const { params, validationErrors } = normalizeListParams(raw);
    if (validationErrors.length > 0) {
      return NextResponse.json(
        { error: "Invalid filter parameters", details: validationErrors },
        { status: 400 }
      );
    }

    const result = await listCompaniesFromDb(params);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[GET /api/companies] Failed", { error: err });
    return NextResponse.json(
      { error: GENERIC_USER_ERROR_MESSAGE },
      { status: 500 }
    );
  }
}
