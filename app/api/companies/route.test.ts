import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { listCompaniesFromDb } from "@/lib/db/companies";
import { GENERIC_USER_ERROR_MESSAGE } from "@/lib/utils/public-error";
import { GET } from "./route";

const mockListCompanies = vi.fn();

vi.mock("@/lib/db/companies", () => ({
  listCompaniesFromDb: (...args: unknown[]) => mockListCompanies(...args),
}));

function request(url: string): NextRequest {
  return new NextRequest(url);
}

const MOCK_SUBJECTS = [
  { ico: "12345678", obchodniJmeno: "ACME s.r.o." },
  { ico: "87654321", obchodniJmeno: "Beta a.s." },
];

describe("GET /api/companies", () => {
  beforeEach(() => {
    mockListCompanies.mockReset();
    mockListCompanies.mockResolvedValue({ subjekty: MOCK_SUBJECTS });
  });

  describe("200 success", () => {
    it("returns companies with correct response shape", async () => {
      const res = await GET(request("http://localhost/api/companies"));
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data).toHaveProperty("subjekty");
      expect(Array.isArray(data.subjekty)).toBe(true);
      expect(data.subjekty).toEqual(MOCK_SUBJECTS);
    });

    it("returns empty subjekty when no rows", async () => {
      mockListCompanies.mockResolvedValueOnce({ subjekty: [] });

      const res = await GET(request("http://localhost/api/companies"));
      const data = await res.json();

      expect(res.status).toBe(200);
      expect(data.subjekty).toEqual([]);
    });
  });

  describe("400 invalid params", () => {
    it("returns 400 with error and details for invalid filter params", async () => {
      const res = await GET(request("http://localhost/api/companies?psc=abc"));
      const data = await res.json();

      expect(res.status).toBe(400);
      expect(data.error).toBe("Invalid filter parameters");
      expect(data.details).toBeDefined();
      expect(Array.isArray(data.details)).toBe(true);
      expect(data.details.length).toBeGreaterThan(0);
      expect(mockListCompanies).not.toHaveBeenCalled();
    });
  });

  describe("500 server error", () => {
    it("returns 500 with generic message on database error", async () => {
      mockListCompanies.mockRejectedValueOnce(new Error("Connection refused"));

      const res = await GET(request("http://localhost/api/companies"));
      const data = await res.json();

      expect(res.status).toBe(500);
      expect(data.error).toBe(GENERIC_USER_ERROR_MESSAGE);
    });

    it("returns 500 when getPool throws (e.g. missing DATABASE_URL)", async () => {
      mockListCompanies.mockRejectedValueOnce(
        new Error(
          "Missing DATABASE_URL. Set it in .env.local (e.g. postgresql://localhost/company_browser)"
        )
      );

      const res = await GET(request("http://localhost/api/companies"));
      const data = await res.json();

      expect(res.status).toBe(500);
      expect(data.error).toBe(GENERIC_USER_ERROR_MESSAGE);
    });
  });
});
