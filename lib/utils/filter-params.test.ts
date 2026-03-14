import { describe, it, expect } from "vitest";
import {
  buildFilterQueryString,
  buildFilterSearchParams,
  buildCompaniesListHref,
  filtersFromSearchParams,
} from "./filter-params";

describe("filter-params", () => {
  describe("buildFilterQueryString", () => {
    it("returns empty string when no filters", () => {
      expect(buildFilterQueryString({})).toBe("");
    });

    it("builds single param", () => {
      expect(buildFilterQueryString({ okreslau: "Praha" })).toBe("okreslau=Praha");
    });

    it("builds multiple params", () => {
      expect(
        buildFilterQueryString({ okreslau: "Praha", obec: "Brno", psc: "110" })
      ).toBe("okreslau=Praha&obec=Brno&psc=110");
    });

    it("ignores undefined values", () => {
      expect(
        buildFilterQueryString({ okreslau: "Praha", obec: undefined, psc: undefined })
      ).toBe("okreslau=Praha");
    });
  });

  describe("buildFilterSearchParams", () => {
    it("returns empty string when no filters", () => {
      expect(buildFilterSearchParams({})).toBe("");
    });

    it("returns ? prefix with params", () => {
      expect(buildFilterSearchParams({ okreslau: "Praha" })).toBe("?okreslau=Praha");
    });
  });

  describe("buildCompaniesListHref", () => {
    it("returns /companies when no filters", () => {
      expect(buildCompaniesListHref({})).toBe("/companies");
    });

    it("returns /companies?params when filters present", () => {
      expect(buildCompaniesListHref({ okreslau: "Praha" })).toBe(
        "/companies?okreslau=Praha"
      );
    });
  });

  describe("filtersFromSearchParams", () => {
    it("extracts string values", () => {
      expect(
        filtersFromSearchParams({ okreslau: "Praha", obec: "Brno", psc: "110" })
      ).toEqual({ okreslau: "Praha", obec: "Brno", psc: "110" });
    });

    it("returns undefined for missing keys", () => {
      expect(filtersFromSearchParams({})).toEqual({
        okreslau: undefined,
        obec: undefined,
        psc: undefined,
      });
    });

    it("ignores array values (takes first or undefined)", () => {
      expect(filtersFromSearchParams({ okreslau: ["a", "b"] })).toEqual({
        okreslau: undefined,
        obec: undefined,
        psc: undefined,
      });
    });

    it("ignores empty string", () => {
      expect(filtersFromSearchParams({ okreslau: "" })).toEqual({
        okreslau: undefined,
        obec: undefined,
        psc: undefined,
      });
    });
  });
});
