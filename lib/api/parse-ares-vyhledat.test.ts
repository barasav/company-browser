import { describe, it, expect } from "vitest";
import {
  parseAresVyhledatResponse,
  type AresVyhledatResponse,
} from "./parse-ares-vyhledat";

const MINIMAL_SUBJEKT = {
  ico: "12345678",
  obchodniJmeno: "Test s.r.o.",
} as const;

describe("parseAresVyhledatResponse", () => {
  it("parses minimal valid response", () => {
    const raw: AresVyhledatResponse = {
      ekonomickeSubjekty: [MINIMAL_SUBJEKT],
    };
    const result = parseAresVyhledatResponse(raw);
    expect(result.ico).toBe(MINIMAL_SUBJEKT.ico);
    expect(result.obchodniJmeno).toBe(MINIMAL_SUBJEKT.obchodniJmeno);
    expect(result.sidlo).toBeUndefined();
  });

  it("parses sidlo with textovaAdresa", () => {
    const raw: AresVyhledatResponse = {
      ekonomickeSubjekty: [
        {
          ico: "11111111",
          obchodniJmeno: "Firma",
          sidlo: { textovaAdresa: "Praha 1, Václavské nám. 1" },
        },
      ],
    };
    const result = parseAresVyhledatResponse(raw);
    expect(result.sidlo?.textovaAdresa).toBe("Praha 1, Václavské nám. 1");
  });

  it("parses full company fields", () => {
    const raw: AresVyhledatResponse = {
      ekonomickeSubjekty: [
        {
          ...MINIMAL_SUBJEKT,
          obchodniJmeno: "ACME s.r.o.",
          sidlo: { textovaAdresa: "Brno" },
          pravniForma: "Společnost s ručením omezeným",
          datumVzniku: "2020-01-15",
          datumAktualizace: "2024-03-01",
          dic: "CZ12345678",
          czNace: ["62.01"],
          czNace2008: ["62.01 - Počítačové programování"],
        },
      ],
    };
    const result = parseAresVyhledatResponse(raw);
    expect(result).toMatchObject({
      ico: MINIMAL_SUBJEKT.ico,
      obchodniJmeno: "ACME s.r.o.",
      pravniForma: "Společnost s ručením omezeným",
      datumVzniku: "2020-01-15",
      datumAktualizace: "2024-03-01",
      dic: "CZ12345678",
      czNace: ["62.01"],
      czNace2008: ["62.01 - Počítačové programování"],
    });
  });

  it("throws when ekonomickeSubjekty is empty", () => {
    const raw: AresVyhledatResponse = { ekonomickeSubjekty: [] };
    expect(() => parseAresVyhledatResponse(raw)).toThrow(
      "Company not found in ARES vyhledat response"
    );
  });

  it("throws when ekonomickeSubjekty is undefined", () => {
    const raw: AresVyhledatResponse = {};
    expect(() => parseAresVyhledatResponse(raw)).toThrow(
      "Company not found in ARES vyhledat response"
    );
  });

  it("uses first subjekt when multiple present", () => {
    const raw: AresVyhledatResponse = {
      ekonomickeSubjekty: [
        { ico: "11111111", obchodniJmeno: "First" },
        { ico: "22222222", obchodniJmeno: "Second" },
      ],
    };
    const result = parseAresVyhledatResponse(raw);
    expect(result.ico).toBe("11111111");
    expect(result.obchodniJmeno).toBe("First");
  });
});
