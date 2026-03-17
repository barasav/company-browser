import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  listCompanies,
  getCompanyDetail,
  CompanyNotFoundError,
} from "./companies";
import { GENERIC_USER_ERROR_MESSAGE } from "@/lib/utils/public-error";

const ARES_BASE =
  "https://ares.gov.cz/ekonomicke-subjekty-v-be/rest";
const VR_URL = (ico: string) =>
  `${ARES_BASE}/ekonomicke-subjekty-vr/${ico}`;
const VYHLEDAT_URL = `${ARES_BASE}/ekonomicke-subjekty/vyhledat`;

const mockFetch = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", mockFetch);
});

describe("listCompanies", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("builds URL with limit only (default)", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ subjekty: [] }),
    });

    await listCompanies({});

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url] = mockFetch.mock.calls[0];
    expect(url).toMatch(/^\/api\/companies\?/);
    const queryStart = url.indexOf("?");
    const params = new URLSearchParams(
      queryStart >= 0 ? url.slice(queryStart + 1) : ""
    );
    expect(params.get("limit")).toBe("10");
    expect(params.has("last_obchodniJmeno")).toBe(false);
    expect(params.has("last_ico")).toBe(false);
  });

  it("builds URL with custom limit and filters", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ subjekty: [] }),
    });

    await listCompanies({
      limit: 25,
      okreslau: "CZ0100",
      obec: "Praha",
      psc: "110",
    });

    const [url] = mockFetch.mock.calls[0];
    const queryStart = url.indexOf("?");
    const params = new URLSearchParams(
      queryStart >= 0 ? url.slice(queryStart + 1) : ""
    );
    expect(params.get("limit")).toBe("25");
    expect(params.get("okreslau")).toBe("CZ0100");
    expect(params.get("obec")).toBe("Praha");
    expect(params.get("psc")).toBe("110");
  });

  it("builds URL with cursor when both last_obchodniJmeno and last_ico provided", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ subjekty: [] }),
    });

    await listCompanies({
      limit: 10,
      last_obchodniJmeno: "ACME s.r.o.",
      last_ico: "12345678",
    });

    const [url] = mockFetch.mock.calls[0];
    const queryStart = url.indexOf("?");
    const params = new URLSearchParams(
      queryStart >= 0 ? url.slice(queryStart + 1) : ""
    );
    expect(params.get("last_obchodniJmeno")).toBe("ACME s.r.o.");
    expect(params.get("last_ico")).toBe("12345678");
  });

  it("does not add cursor when only one of last_obchodniJmeno/last_ico provided", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ subjekty: [] }),
    });

    await listCompanies({
      last_obchodniJmeno: "ACME",
      // last_ico missing
    });

    const [url] = mockFetch.mock.calls[0];
    const queryStart = url.indexOf("?");
    const params = new URLSearchParams(
      queryStart >= 0 ? url.slice(queryStart + 1) : ""
    );
    expect(params.has("last_obchodniJmeno")).toBe(false);
    expect(params.has("last_ico")).toBe(false);
  });

  it("returns parsed JSON on success", async () => {
    const subjekty = [
      { ico: "12345678", obchodniJmeno: "ACME s.r.o." },
      { ico: "87654321", obchodniJmeno: "Beta a.s." },
    ];
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ subjekty }),
    });

    const result = await listCompanies({});

    expect(result).toEqual({ subjekty });
  });

  it("throws generic error when fetch returns !ok", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });

    await expect(listCompanies({})).rejects.toThrow(GENERIC_USER_ERROR_MESSAGE);
  });
});

describe("getCompanyDetail", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  it("throws on invalid ICO (empty)", async () => {
    await expect(getCompanyDetail("")).rejects.toThrow("Invalid ICO:");
  });

  it("throws on invalid ICO (non-digits)", async () => {
    await expect(getCompanyDetail("abc")).rejects.toThrow("Invalid ICO: abc");
    await expect(getCompanyDetail("12a34")).rejects.toThrow("Invalid ICO: 12a34");
  });

  it("throws on invalid ICO (more than 8 digits)", async () => {
    await expect(getCompanyDetail("123456789")).rejects.toThrow(
      "Invalid ICO: 123456789"
    );
  });

  it("accepts 1–8 digit ICO", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ zaznamy: [], icoId: "00000123" }),
    });
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ekonomickeSubjekty: [] }),
    });

    const result = await getCompanyDetail("123");
    expect(result.ico).toBe("00000123");
    expect(mockFetch).toHaveBeenNthCalledWith(
      1,
      VR_URL("00000123"),
      expect.any(Object)
    );
  });

  it("returns detail from VR when VR returns 200 and supplements czNace from vyhledat", async () => {
    const vrRaw = {
      zaznamy: [
        {
          primarniZaznam: true,
          ico: [{ hodnota: "12345678" }],
          obchodniJmeno: [{ hodnota: "ACME s.r.o." }],
        },
      ],
    };
    const vyhledatRaw = {
      ekonomickeSubjekty: [
        {
          ico: "12345678",
          obchodniJmeno: "ACME s.r.o.",
          czNace: ["62.01"],
          czNace2008: ["62.01 - Programování"],
        },
      ],
    };

    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => vrRaw,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => vyhledatRaw,
      });

    const result = await getCompanyDetail("12345678");

    expect(result).toMatchObject({
      ico: "12345678",
      obchodniJmeno: "ACME s.r.o.",
      czNace: ["62.01"],
      czNace2008: ["62.01 - Programování"],
    });
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(mockFetch).toHaveBeenNthCalledWith(
      1,
      VR_URL("12345678"),
      expect.any(Object)
    );
    expect(mockFetch).toHaveBeenNthCalledWith(
      2,
      VYHLEDAT_URL,
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ ico: ["12345678"], start: 0, pocet: 1 }),
      })
    );
  });

  it("returns detail from VR without czNace when vyhledat returns empty or no czNace", async () => {
    const vrRaw = {
      zaznamy: [
        {
          primarniZaznam: true,
          ico: [{ hodnota: "12345678" }],
          obchodniJmeno: [{ hodnota: "ACME s.r.o." }],
        },
      ],
    };

    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => vrRaw,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ekonomickeSubjekty: [{}] }),
      });

    const result = await getCompanyDetail("12345678");

    expect(result).toMatchObject({
      ico: "12345678",
      obchodniJmeno: "ACME s.r.o.",
    });
    expect(result.czNace).toBeUndefined();
    expect(result.czNace2008).toBeUndefined();
  });

  it("falls back to vyhledat when VR returns 404", async () => {
    const vyhledatRaw = {
      ekonomickeSubjekty: [
        {
          ico: "12345678",
          obchodniJmeno: "ACME s.r.o.",
          sidlo: { textovaAdresa: "Praha 1" },
        },
      ],
    };

    mockFetch
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: "Not Found",
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => vyhledatRaw,
      });

    const result = await getCompanyDetail("12345678");

    expect(result).toMatchObject({
      ico: "12345678",
      obchodniJmeno: "ACME s.r.o.",
      sidlo: expect.objectContaining({ textovaAdresa: "Praha 1" }),
    });
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(mockFetch).toHaveBeenNthCalledWith(1, VR_URL("12345678"), expect.any(Object));
    expect(mockFetch).toHaveBeenNthCalledWith(2, VYHLEDAT_URL, expect.any(Object));
  });

  it("throws CompanyNotFoundError when VR 404 and vyhledat returns empty", async () => {
    mockFetch
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: "Not Found",
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ ekonomickeSubjekty: [] }),
      });

    await expect(getCompanyDetail("12345678")).rejects.toMatchObject({
      name: "CompanyNotFoundError",
      message: "Company with ICO 12345678 not found",
    });
  });

  it("throws when VR returns non-404 error", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });

    await expect(getCompanyDetail("12345678")).rejects.toThrow(
      "ARES detail failed: 500 Internal Server Error"
    );
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it("throws when vyhledat returns !ok on 404 fallback", async () => {
    mockFetch
      .mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: "Not Found",
      })
      .mockResolvedValueOnce({
        ok: false,
        status: 502,
        statusText: "Bad Gateway",
      });

    await expect(getCompanyDetail("12345678")).rejects.toThrow(
      "ARES vyhledat failed: 502 Bad Gateway"
    );
  });

  it("throws timeout message when fetch aborts", async () => {
    mockFetch.mockRejectedValueOnce(
      Object.assign(new Error("aborted"), { name: "AbortError" })
    );

    await expect(getCompanyDetail("12345678")).rejects.toThrow(
      /ARES request timed out/
    );
  });
});

describe("CompanyNotFoundError", () => {
  it("has correct name and message", () => {
    const err = new CompanyNotFoundError("12345678");
    expect(err.name).toBe("CompanyNotFoundError");
    expect(err.message).toBe("Company with ICO 12345678 not found");
    expect(err).toBeInstanceOf(Error);
  });
});
