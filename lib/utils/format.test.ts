import { describe, it, expect } from "vitest";
import { parseObchodniJmeno } from "./format";

describe("parseObchodniJmeno", () => {
  it("extracts name and suffix when name is in quotes", () => {
    const result = parseObchodniJmeno('"ANTIKVAREINART" veřejná obchodní společnost');
    expect(result.name).toBe("ANTIKVAREINART");
    expect(result.suffix).toBe("veřejná obchodní společnost");
  });

  it("extracts name only when no suffix after quotes", () => {
    const result = parseObchodniJmeno('" Chaty Jelenice "');
    expect(result.name).toBe("Chaty Jelenice");
    expect(result.suffix).toBeUndefined();
  });

  it("handles name with trailing space in quotes (trims name)", () => {
    const result = parseObchodniJmeno('"ANNA " v. o. s. v likvidaci');
    expect(result.name).toBe("ANNA");
    expect(result.suffix).toBe("v. o. s. v likvidaci");
  });

  it("extracts name and suffix when comma separates them", () => {
    const result = parseObchodniJmeno("DRUVT, družstvo v likvidaci");
    expect(result.name).toBe("DRUVT");
    expect(result.suffix).toBe("družstvo v likvidaci");
  });

  it("extracts name and suffix for spol. s r.o. format", () => {
    const result = parseObchodniJmeno("SVEBOC, spol. s r.o.");
    expect(result.name).toBe("SVEBOC");
    expect(result.suffix).toBe("spol. s r.o.");
  });

  it("splits on first comma when suffix contains comma", () => {
    const result = parseObchodniJmeno("Svébyt, bytové družstvo, v likvidaci");
    expect(result.name).toBe("Svébyt");
    expect(result.suffix).toBe("bytové družstvo, v likvidaci");
  });

  it("extracts name and suffix when known legal form at end (no comma)", () => {
    const result = parseObchodniJmeno("ACME s.r.o.");
    expect(result.name).toBe("ACME");
    expect(result.suffix).toBe("s.r.o.");
  });

  it("extracts name and suffix for a.s. at end", () => {
    const result = parseObchodniJmeno("AUSTRA a.s.");
    expect(result.name).toBe("AUSTRA");
    expect(result.suffix).toBe("a.s.");
  });

  it("extracts name and suffix for vinařský spolek at end", () => {
    const result = parseObchodniJmeno("AUTENTISTA MORAVIA MAGNA vinařský spolek");
    expect(result.name).toBe("AUTENTISTA MORAVIA MAGNA");
    expect(result.suffix).toBe("vinařský spolek");
  });

  it("extracts name and suffix for multi-word company with s.r.o.", () => {
    const result = parseObchodniJmeno("ARVUT Company s.r.o.");
    expect(result.name).toBe("ARVUT Company");
    expect(result.suffix).toBe("s.r.o.");
  });

  it("returns whole string as name when no known suffix and no comma", () => {
    const result = parseObchodniJmeno("ACME Corp");
    expect(result.name).toBe("ACME Corp");
    expect(result.suffix).toBeUndefined();
  });

  it("handles empty string", () => {
    const result = parseObchodniJmeno("");
    expect(result.name).toBe("");
    expect(result.suffix).toBeUndefined();
  });
});
