import { describe, it, expect } from "vitest";
import {
  parseAresVrResponse,
  type AresVrResponse,
} from "./parse-ares-vr";

describe("parseAresVrResponse", () => {
  it("returns minimal object when zaznamy is empty", () => {
    const raw: AresVrResponse = { icoId: "12345678" };
    const result = parseAresVrResponse(raw);
    expect(result).toMatchObject({
      ico: "12345678",
      obchodniJmeno: undefined,
      dic: "CZ12345678",
    });
  });

  it("returns minimal object when zaznamy is undefined", () => {
    const raw: AresVrResponse = { icoId: "11111111", dicId: "CZ11111111" };
    const result = parseAresVrResponse(raw);
    expect(result).toMatchObject({
      ico: "11111111",
      obchodniJmeno: undefined,
      dic: "CZ11111111",
    });
  });

  it("parses minimal primarni zaznam", () => {
    const raw: AresVrResponse = {
      zaznamy: [
        {
          primarniZaznam: true,
          ico: [{ hodnota: "12345678" }],
          obchodniJmeno: [{ hodnota: "Test s.r.o." }],
        },
      ],
    };
    const result = parseAresVrResponse(raw);
    expect(result).toMatchObject({
      ico: "12345678",
      obchodniJmeno: "Test s.r.o.",
      dic: "CZ12345678",
    });
  });

  it("uses first zaznam when primarniZaznam is not set", () => {
    const raw: AresVrResponse = {
      zaznamy: [
        {
          ico: [{ hodnota: "11111111" }],
          obchodniJmeno: [{ hodnota: "First s.r.o." }],
        },
      ],
    };
    const result = parseAresVrResponse(raw);
    expect(result.ico).toBe("11111111");
    expect(result.obchodniJmeno).toBe("First s.r.o.");
  });

  it("prefers primarni zaznam over first", () => {
    const raw: AresVrResponse = {
      zaznamy: [
        { ico: [{ hodnota: "11111111" }], obchodniJmeno: [{ hodnota: "First" }] },
        {
          primarniZaznam: true,
          ico: [{ hodnota: "22222222" }],
          obchodniJmeno: [{ hodnota: "Primary" }],
        },
      ],
    };
    const result = parseAresVrResponse(raw);
    expect(result.ico).toBe("22222222");
    expect(result.obchodniJmeno).toBe("Primary");
  });

  it("uses latest active value when multiple HodnotaZaznam (ignores datumVymazu)", () => {
    const raw: AresVrResponse = {
      zaznamy: [
        {
          primarniZaznam: true,
          obchodniJmeno: [
            { hodnota: "Old name", datumVymazu: "2020-01-01" },
            { hodnota: "Current name" },
          ],
        },
      ],
    };
    const result = parseAresVrResponse(raw);
    expect(result.obchodniJmeno).toBe("Current name");
  });

  it("parses sidlo from adresy with typAdresy SIDLO", () => {
    const raw: AresVrResponse = {
      zaznamy: [
        {
          primarniZaznam: true,
          ico: [{ hodnota: "12345678" }],
          adresy: [
            {
              typAdresy: "SIDLO",
              adresa: { textovaAdresa: "Praha 1, Václavské nám. 1" },
            },
          ],
        },
      ],
    };
    const result = parseAresVrResponse(raw);
    expect(result.sidlo?.textovaAdresa).toBe("Praha 1, Václavské nám. 1");
  });

  it("ignores adresy without typAdresy SIDLO", () => {
    const raw: AresVrResponse = {
      zaznamy: [
        {
          primarniZaznam: true,
          ico: [{ hodnota: "12345678" }],
          adresy: [
            {
              typAdresy: "KORESPONDENCNI",
              adresa: { textovaAdresa: "Other address" },
            },
          ],
        },
      ],
    };
    const result = parseAresVrResponse(raw);
    expect(result.sidlo).toBeUndefined();
  });

  it("parses statutarniOrgan from clenoveOrganu", () => {
    const raw: AresVrResponse = {
      zaznamy: [
        {
          primarniZaznam: true,
          ico: [{ hodnota: "12345678" }],
          statutarniOrgany: [
            {
              clenoveOrganu: [
                {
                  fyzickaOsoba: {
                    jmeno: "Jan",
                    prijmeni: "Novák",
                    datumNarozeni: "1980-05-15",
                  },
                  clenstvi: { funkce: { nazev: "jednatel" } },
                },
              ],
            },
          ],
        },
      ],
    };
    const result = parseAresVrResponse(raw);
    expect(result.statutarniOrgan).toHaveLength(1);
    expect(result.statutarniOrgan?.[0]).toMatchObject({
      jmeno: "Jan",
      prijmeni: "Novák",
      funkce: "jednatel",
      datumNarozeni: "1980-05-15",
    });
  });

  it("filters out statutarniOrgan members with datumVymazu", () => {
    const raw: AresVrResponse = {
      zaznamy: [
        {
          primarniZaznam: true,
          ico: [{ hodnota: "12345678" }],
          statutarniOrgany: [
            {
              clenoveOrganu: [
                {
                  datumVymazu: "2023-01-01",
                  fyzickaOsoba: { jmeno: "Old", prijmeni: "Director" },
                  clenstvi: { funkce: { nazev: "jednatel" } },
                },
                {
                  fyzickaOsoba: { jmeno: "Current", prijmeni: "Director" },
                  clenstvi: { funkce: { nazev: "jednatel" } },
                },
              ],
            },
          ],
        },
      ],
    };
    const result = parseAresVrResponse(raw);
    expect(result.statutarniOrgan).toHaveLength(1);
    expect(result.statutarniOrgan?.[0].jmeno).toBe("Current");
  });

  it("parses czNace from cinnosti", () => {
    const raw: AresVrResponse = {
      zaznamy: [
        {
          primarniZaznam: true,
          ico: [{ hodnota: "12345678" }],
          cinnosti: {
            czNace: [
              { hodnota: "62.01" },
              { hodnota: "62.02", datumVymazu: "2024-01-01" },
              { hodnota: "62.09" },
            ],
          },
        },
      ],
    };
    const result = parseAresVrResponse(raw);
    expect(result.czNace).toEqual(["62.01", "62.09"]);
  });

  it("parses full company fields", () => {
    const raw: AresVrResponse = {
      icoId: "12345678",
      dicId: "CZ12345678",
      zaznamy: [
        {
          primarniZaznam: true,
          datumZapisu: "2020-01-15",
          datumAktualizace: "2024-03-01",
          ico: [{ hodnota: "12345678" }],
          dic: [{ hodnota: "CZ12345678" }],
          obchodniJmeno: [{ hodnota: "ACME s.r.o." }],
          pravniForma: [{ hodnota: "Společnost s ručením omezeným" }],
          adresy: [
            {
              typAdresy: "SIDLO",
              adresa: { textovaAdresa: "Praha 1" },
            },
          ],
          cinnosti: {
            czNace: [{ hodnota: "62.01" }],
          },
          statutarniOrgany: [
            {
              clenoveOrganu: [
                {
                  fyzickaOsoba: {
                    jmeno: "Jan",
                    prijmeni: "Novák",
                    adresa: { textovaAdresa: "Brno" },
                  },
                  clenstvi: { funkce: { nazev: "jednatel" } },
                },
              ],
            },
          ],
        },
      ],
    };
    const result = parseAresVrResponse(raw);
    expect(result).toMatchObject({
      ico: "12345678",
      obchodniJmeno: "ACME s.r.o.",
      pravniForma: "Společnost s ručením omezeným",
      datumVzniku: "2020-01-15",
      datumAktualizace: "2024-03-01",
      dic: "CZ12345678",
      czNace: ["62.01"],
    });
    expect(result.sidlo?.textovaAdresa).toBe("Praha 1");
    expect(result.statutarniOrgan).toHaveLength(1);
    expect(result.statutarniOrgan?.[0].textovaAdresa).toBe("Brno");
  });

  it("returns undefined statutarniOrgan when empty", () => {
    const raw: AresVrResponse = {
      zaznamy: [
        {
          primarniZaznam: true,
          ico: [{ hodnota: "12345678" }],
          statutarniOrgany: [],
        },
      ],
    };
    const result = parseAresVrResponse(raw);
    expect(result.statutarniOrgan).toBeUndefined();
  });

  it("uses raw.icoId when primarni ico has no hodnota", () => {
    const raw: AresVrResponse = {
      icoId: "87654321",
      zaznamy: [
        {
          primarniZaznam: true,
          ico: [],
          obchodniJmeno: [{ hodnota: "Test" }],
        },
      ],
    };
    const result = parseAresVrResponse(raw);
    expect(result.ico).toBe("87654321");
  });
});
