import { NextRequest, NextResponse } from "next/server";
import { parseAresVrResponse } from "@/lib/api/parse-ares-vr";

const ARES_BASE = "https://ares.gov.cz/ekonomicke-subjekty-v-be/rest";

/**
 * GET /api/companies/[ico] - proxy for ARES ekonomicke-subjekty-vr (bypasses CORS)
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ ico: string }> }
) {
  try {
    const { ico } = await params;
    const paddedIco = String(ico).padStart(8, "0");

    const res = await fetch(
      `${ARES_BASE}/ekonomicke-subjekty-vr/${paddedIco}`,
      { headers: { Accept: "application/json" } }
    );

    if (!res.ok) {
      if (res.status === 404) {
        return NextResponse.json(
          { error: `Company with ICO ${ico} not found` },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: `ARES detail failed: ${res.status} ${res.statusText}` },
        { status: res.status }
      );
    }

    const raw = await res.json();
    const data = parseAresVrResponse(raw);
    return NextResponse.json(data);
  } catch (error) {
    console.error("ARES detail proxy error:", error);
    return NextResponse.json(
      { error: "Failed to connect to ARES API" },
      { status: 502 }
    );
  }
}
