import { NextResponse } from "next/server";
import {
  initCiselniky,
  getPravniFormy,
  getNace,
  getOkresy,
} from "@/lib/data/ciselniky";

/**
 * GET /api/ciselniky – returns loaded codebooks (legal forms, CZ-NACE, districts).
 * Used on the client where direct fetch to ČSÚ is blocked by CORS.
 */
export async function GET() {
  await initCiselniky();
  return NextResponse.json({
    pravniFormy: getPravniFormy(),
    nace: getNace(),
    okresy: getOkresy(),
  });
}
