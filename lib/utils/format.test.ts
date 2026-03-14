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

  it("returns whole string as name when no quotes and no comma", () => {
    const result = parseObchodniJmeno("ACME s.r.o.");
    expect(result.name).toBe("ACME s.r.o.");
    expect(result.suffix).toBeUndefined();
  });

  it("handles empty string", () => {
    const result = parseObchodniJmeno("");
    expect(result.name).toBe("");
    expect(result.suffix).toBeUndefined();
  });
});
