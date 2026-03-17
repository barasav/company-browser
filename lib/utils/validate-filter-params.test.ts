import { describe, it, expect } from "vitest";
import { validateFilterParams } from "./validate-filter-params";

describe("validateFilterParams", () => {
  it("returns no errors for valid empty params", () => {
    expect(validateFilterParams({})).toEqual([]);
  });

  it("accepts valid okreslau", () => {
    expect(validateFilterParams({ okreslau: "Praha" })).toEqual([]);
    expect(validateFilterParams({ okreslau: "Brno-město" })).toEqual([]);
  });

  it("rejects okreslau exceeding max length", () => {
    const long = "a".repeat(101);
    expect(validateFilterParams({ okreslau: long })).toEqual([
      { field: "okreslau", message: "Max length is 100" },
    ]);
  });

  it("accepts okreslau without character whitelist (parameterized SQL)", () => {
    expect(validateFilterParams({ okreslau: "Praha<script>" })).toEqual([]);
  });

  it("accepts valid obec", () => {
    expect(validateFilterParams({ obec: "Brno" })).toEqual([]);
    expect(validateFilterParams({ obec: "Praha 1" })).toEqual([]);
  });

  it("rejects obec exceeding max length", () => {
    const long = "a".repeat(201);
    expect(validateFilterParams({ obec: long })).toEqual([
      { field: "obec", message: "Max length is 200" },
    ]);
  });

  it("accepts obec without character whitelist (parameterized SQL)", () => {
    expect(validateFilterParams({ obec: "Brno; DROP TABLE" })).toEqual([]);
  });

  it("accepts valid psc (1–5 digits)", () => {
    expect(validateFilterParams({ psc: "110" })).toEqual([]);
    expect(validateFilterParams({ psc: "11000" })).toEqual([]);
    expect(validateFilterParams({ psc: "1" })).toEqual([]);
  });

  it("rejects psc with non-digits", () => {
    expect(validateFilterParams({ psc: "110 00" })).toEqual([
      { field: "psc", message: "Must be 1–5 digits" },
    ]);
    expect(validateFilterParams({ psc: "abc" })).toEqual([
      { field: "psc", message: "Must be 1–5 digits" },
    ]);
  });

  it("rejects psc exceeding 5 digits", () => {
    expect(validateFilterParams({ psc: "123456" })).toEqual([
      { field: "psc", message: "Must be 1–5 digits" },
    ]);
  });

  it("rejects psc with mixed content", () => {
    expect(validateFilterParams({ psc: "11a" })).toEqual([
      { field: "psc", message: "Must be 1–5 digits" },
    ]);
  });

  it("accepts valid cursor (both last_obchodniJmeno and last_ico)", () => {
    expect(
      validateFilterParams({
        last_obchodniJmeno: "ACME s.r.o.",
        last_ico: "12345678",
      })
    ).toEqual([]);
  });

  it("rejects cursor when only one of last_obchodniJmeno/last_ico is provided", () => {
    expect(
      validateFilterParams({ last_obchodniJmeno: "ACME", last_ico: "" })
    ).toEqual([
      {
        field: "cursor",
        message:
          "Both last_obchodniJmeno and last_ico must be provided together",
      },
    ]);
    expect(
      validateFilterParams({ last_obchodniJmeno: "", last_ico: "12345678" })
    ).toEqual([
      {
        field: "cursor",
        message:
          "Both last_obchodniJmeno and last_ico must be provided together",
      },
    ]);
  });

  it("rejects invalid last_ico (not 8 digits)", () => {
    expect(
      validateFilterParams({
        last_obchodniJmeno: "ACME",
        last_ico: "123",
      })
    ).toEqual([{ field: "last_ico", message: "Must be exactly 8 digits" }]);
    expect(
      validateFilterParams({
        last_obchodniJmeno: "ACME",
        last_ico: "123456789",
      })
    ).toEqual([{ field: "last_ico", message: "Must be exactly 8 digits" }]);
  });

  it("rejects last_obchodniJmeno exceeding max length", () => {
    const long = "a".repeat(501);
    expect(
      validateFilterParams({
        last_obchodniJmeno: long,
        last_ico: "12345678",
      })
    ).toEqual([
      { field: "last_obchodniJmeno", message: "Max length is 500" },
    ]);
  });

  it("accepts last_obchodniJmeno without character whitelist (parameterized SQL)", () => {
    expect(
      validateFilterParams({
        last_obchodniJmeno: "ACME<script>",
        last_ico: "12345678",
      })
    ).toEqual([]);
  });

  it("ignores empty/whitespace-only values", () => {
    expect(validateFilterParams({ okreslau: "  ", obec: "", psc: "" })).toEqual(
      []
    );
  });

  it("trims values before validation", () => {
    expect(validateFilterParams({ okreslau: "  Praha  " })).toEqual([]);
    expect(validateFilterParams({ psc: "  110  " })).toEqual([]);
  });
});
