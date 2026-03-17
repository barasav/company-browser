import { describe, it, expect } from "vitest";
import {
  buildFilterParams,
  filtersFromSearchParams,
  toFilterDisplayValues,
} from "./filter-params";

describe("filter-params", () => {
  describe("buildFilterParams", () => {
    describe("format: query (default)", () => {
      it("returns empty string when no filters", () => {
        expect(buildFilterParams({})).toBe("");
      });

      it("builds single param", () => {
        expect(buildFilterParams({ okreslau: "Praha" })).toBe("okreslau=Praha");
      });

      it("builds multiple params", () => {
        expect(
          buildFilterParams({ okreslau: "Praha", obec: "Brno", psc: "110" })
        ).toBe("okreslau=Praha&obec=Brno&psc=110");
      });

      it("ignores undefined values", () => {
        expect(
          buildFilterParams({ okreslau: "Praha", obec: undefined, psc: undefined })
        ).toBe("okreslau=Praha");
      });
    });

    describe("format: search", () => {
      it("returns empty string when no filters", () => {
        expect(buildFilterParams({}, { format: "search" })).toBe("");
      });

      it("returns ? prefix with params", () => {
        expect(buildFilterParams({ okreslau: "Praha" }, { format: "search" })).toBe(
          "?okreslau=Praha"
        );
      });
    });

    describe("format: href", () => {
      it("returns /companies when no filters", () => {
        expect(buildFilterParams({}, { format: "href" })).toBe("/companies");
      });

      it("returns /companies?params when filters present", () => {
        expect(buildFilterParams({ okreslau: "Praha" }, { format: "href" })).toBe(
          "/companies?okreslau=Praha"
        );
      });

      it("uses custom basePath when provided", () => {
        expect(
          buildFilterParams({ okreslau: "Praha" }, { format: "href", basePath: "/custom" })
        ).toBe("/custom?okreslau=Praha");
      });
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

  describe("toFilterDisplayValues", () => {
    it("converts optional params to required strings", () => {
      expect(toFilterDisplayValues({ okreslau: "Praha", obec: "Brno" })).toEqual(
        { okreslau: "Praha", obec: "Brno", psc: "" }
      );
    });

    it("uses empty string for undefined", () => {
      expect(toFilterDisplayValues({})).toEqual({
        okreslau: "",
        obec: "",
        psc: "",
      });
    });
  });
});
