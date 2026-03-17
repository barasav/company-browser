import { describe, it, expect } from "vitest";
import {
  normalizeListParams,
  DEFAULT_LIMIT,
  MAX_LIMIT,
} from "./normalize-list-params";

describe("normalizeListParams", () => {
  it("returns default limit when not specified", () => {
    const { params, validationErrors } = normalizeListParams({});
    expect(validationErrors).toEqual([]);
    expect(params.limit).toBe(DEFAULT_LIMIT);
  });

  it("clamps limit to MAX_LIMIT", () => {
    const { params } = normalizeListParams({ limit: "500" });
    expect(params.limit).toBe(MAX_LIMIT);
  });

  it("uses default for invalid limit string", () => {
    const { params } = normalizeListParams({ limit: "abc" });
    expect(params.limit).toBe(DEFAULT_LIMIT);
  });

  it("clamps limit to 1 when 0", () => {
    const { params } = normalizeListParams({ limit: "0" });
    expect(params.limit).toBe(1);
  });

  it("trims filter params", () => {
    const { params } = normalizeListParams({ okreslau: "  Praha  " });
    expect(params.okreslau).toBe("Praha");
  });

  it("returns validation errors for invalid psc", () => {
    const { params, validationErrors } = normalizeListParams({ psc: "abc" });
    expect(validationErrors).toContainEqual(
      expect.objectContaining({ field: "psc", message: "Must be 1–5 digits" })
    );
    expect(params.psc).toBe("abc");
  });

  it("returns validation errors for partial cursor", () => {
    const { validationErrors } = normalizeListParams({ last_ico: "12345678" });
    expect(validationErrors).toContainEqual(
      expect.objectContaining({
        field: "cursor",
        message:
          "Both last_obchodniJmeno and last_ico must be provided together",
      })
    );
  });

  it("accepts valid params with no errors", () => {
    const { params, validationErrors } = normalizeListParams({
      limit: 20,
      okreslau: "Praha",
      obec: "Brno",
      psc: "110",
    });
    expect(validationErrors).toEqual([]);
    expect(params.limit).toBe(20);
    expect(params.okreslau).toBe("Praha");
    expect(params.obec).toBe("Brno");
    expect(params.psc).toBe("110");
  });
});
