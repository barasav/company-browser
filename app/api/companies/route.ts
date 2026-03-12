import { NextRequest, NextResponse } from "next/server";

const ARES_BASE = "https://ares.gov.cz/ekonomicke-subjekty-vr/rest";

/**
 * POST /api/companies - proxy for ARES search (bypasses CORS)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const res = await fetch(`${ARES_BASE}/ekonomicke-subjekty/vyhledat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        obchodniJmeno: body.obchodniJmeno,
        ico: body.ico,
        start: body.start ?? 0,
        pocet: body.pocet ?? 20,
        razeni: body.razeni ?? [""],
      }),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `ARES search failed: ${res.status} ${res.statusText}` },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("ARES search proxy error:", error);
    return NextResponse.json(
      { error: "Failed to connect to ARES API" },
      { status: 502 }
    );
  }
}
