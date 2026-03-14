import { NextResponse } from "next/server";
import { getPravniFormy, getNace, getOkresy } from "@/lib/data/ciselniky";

/**
 * GET /api/ciselniky – returns loaded codebooks (legal forms, CZ-NACE, districts).
 * Used on the client where direct fetch to ČSÚ is blocked by CORS.
 */
export async function GET() {
  try {
    const [pravniFormy, nace, okresy] = await Promise.all([
      getPravniFormy(),
      getNace(),
      getOkresy(),
    ]);
    return NextResponse.json({ pravniFormy, nace, okresy });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[api/ciselniky] Failed to load codebooks:", msg);
    return NextResponse.json(
      {
        error:
          "Codebooks temporarily unavailable. Please try again later.",
      },
      { status: 503 }
    );
  }
}
