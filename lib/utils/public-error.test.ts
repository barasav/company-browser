import { describe, it, expect } from "vitest";
import {
  GENERIC_USER_ERROR_MESSAGE,
  RATE_LIMIT_USER_MESSAGE,
} from "./public-error";

describe("public-error", () => {
  it("exports generic user error message", () => {
    expect(GENERIC_USER_ERROR_MESSAGE).toBe(
      "Nepodařilo se načíst data. Zkuste to prosím znovu později."
    );
  });

  it("exports rate limit user message", () => {
    expect(RATE_LIMIT_USER_MESSAGE).toBe(
      "Příliš mnoho požadavků. Zkuste to prosím znovu později."
    );
  });
});
