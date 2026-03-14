import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { getPool } from "@/lib/db/postgres";
import { GET } from "./route";

const mockQuery = vi.fn();

vi.mock("@/lib/db/postgres", () => ({
  getPool: vi.fn(() => ({
    query: mockQuery,
  })),
}));

function request(url: string): NextRequest {
  return new NextRequest(url);
}

// DB row format (snake_case) - what pool.query returns
const MOCK_COMPANIES_ROWS = [
  { ico: "12345678", obchodni_jmeno: "ACME s.r.o." },
  { ico: "87654321", obchodni_jmeno: "Beta a.s." },
] as const;

// API response format (camelCase) - what GET returns in subjekty
const MOCK_SUBJECTS = MOCK_COMPANIES_ROWS.map((r) => ({
  ico: r.ico,
  obchodniJmeno: r.obchodni_jmeno,
}));

describe("GET /api/companies", () => {
  beforeEach(() => {
    mockQuery.mockReset();
    mockQuery.mockResolvedValue({ rows: MOCK_COMPANIES_ROWS });
  });

  it("returns companies on success", async () => {
    const res = await GET(request("http://localhost/api/companies"));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual({ subjekty: MOCK_SUBJECTS });
    expect(mockQuery).toHaveBeenCalledTimes(1);
  });

  it("uses default limit when not specified", async () => {
    await GET(request("http://localhost/api/companies"));

    const [sql, values] = mockQuery.mock.calls[0];
    expect(sql).toContain("LIMIT $");
    expect(values).toContain(10);
  });

  it("accepts custom limit", async () => {
    await GET(request("http://localhost/api/companies?limit=5"));

    const [, values] = mockQuery.mock.calls[0];
    expect(values).toContain(5);
  });

  it("caps limit at MAX_LIMIT (100)", async () => {
    await GET(request("http://localhost/api/companies?limit=500"));

    const [, values] = mockQuery.mock.calls[0];
    expect(values).toContain(100);
  });

  it("uses default limit for invalid limit param", async () => {
    await GET(request("http://localhost/api/companies?limit=abc"));

    const [, values] = mockQuery.mock.calls[0];
    expect(values).toContain(10);
  });

  it("adds okreslau filter", async () => {
    await GET(request("http://localhost/api/companies?okreslau=Praha"));

    const [sql, values] = mockQuery.mock.calls[0];
    expect(sql).toContain("okreslau = $1");
    expect(values).toContain("Praha");
  });

  it("adds obec filter with ILIKE", async () => {
    await GET(request("http://localhost/api/companies?obec=Brno"));

    const [sql, values] = mockQuery.mock.calls[0];
    expect(sql).toContain("obec_text ILIKE $");
    expect(values).toContain("%Brno%");
  });

  it("adds psc filter with prefix", async () => {
    await GET(request("http://localhost/api/companies?psc=110"));

    const [sql, values] = mockQuery.mock.calls[0];
    expect(sql).toContain("psc LIKE $");
    expect(values).toContain("110%");
  });

  it("adds cursor for pagination", async () => {
    const [first] = MOCK_COMPANIES_ROWS;
    await GET(
      request(
        `http://localhost/api/companies?last_obchodniJmeno=${first.obchodni_jmeno}&last_ico=${first.ico}`
      )
    );

    const [sql, values] = mockQuery.mock.calls[0];
    expect(sql).toContain("(obchodni_jmeno, ico) >");
    expect(values).toContain(first.obchodni_jmeno);
    expect(values).toContain(first.ico);
  });

  it("combines multiple filters", async () => {
    await GET(
      request(
        "http://localhost/api/companies?okreslau=Praha&obec=Vinohrady&limit=20"
      )
    );

    const [sql, values] = mockQuery.mock.calls[0];
    expect(sql).toContain("okreslau = $1");
    expect(sql).toContain("obec_text ILIKE $2");
    expect(values).toContain("Praha");
    expect(values).toContain("%Vinohrady%");
    expect(values).toContain(20);
  });

  it("trims filter params", async () => {
    await GET(request("http://localhost/api/companies?okreslau=  Praha  "));

    const [, values] = mockQuery.mock.calls[0];
    expect(values).toContain("Praha");
  });

  it("returns empty subjekty when no rows", async () => {
    mockQuery.mockResolvedValueOnce({ rows: [] });

    const res = await GET(request("http://localhost/api/companies"));
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.subjekty).toEqual([]);
  });

  it("returns 503 when DATABASE_URL is missing", async () => {
    vi.mocked(getPool).mockImplementationOnce(() => {
      throw new Error(
        "Missing DATABASE_URL. Set it in .env.local (e.g. postgresql://localhost/company_browser)"
      );
    });

    const res = await GET(request("http://localhost/api/companies"));
    const data = await res.json();

    expect(res.status).toBe(503);
    expect(data.error).toContain("Database not configured");
  });

  it("returns 500 on generic database error", async () => {
    mockQuery.mockRejectedValueOnce(new Error("Connection refused"));

    const res = await GET(request("http://localhost/api/companies"));
    const data = await res.json();

    expect(res.status).toBe(500);
    expect(data.error).toBe("Failed to fetch companies");
  });
});
