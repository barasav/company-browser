import { describe, it, expect } from "vitest";
import { getCursorAndHasMore } from "./company-list";

describe("getCursorAndHasMore", () => {
  const PAGE_SIZE = 10;

  it("returns cursor and hasMore when full page", () => {
    const subjekty = [
      { ico: "1", obchodniJmeno: "A" },
      { ico: "2", obchodniJmeno: "B" },
    ];
    const result = getCursorAndHasMore(subjekty, 2);
    expect(result).toEqual({
      cursor: { obchodniJmeno: "B", ico: "2" },
      hasMore: true,
    });
  });

  it("returns null cursor and hasMore false when partial page", () => {
    const subjekty = [{ ico: "1", obchodniJmeno: "A" }];
    const result = getCursorAndHasMore(subjekty, 2);
    expect(result).toEqual({
      cursor: { obchodniJmeno: "A", ico: "1" },
      hasMore: false,
    });
  });

  it("returns null cursor when empty", () => {
    const result = getCursorAndHasMore([], PAGE_SIZE);
    expect(result).toEqual({ cursor: null, hasMore: false });
  });

  it("returns null cursor when last item missing ico", () => {
    const subjekty = [{ obchodniJmeno: "A" }];
    const result = getCursorAndHasMore(subjekty, 1);
    expect(result).toEqual({ cursor: null, hasMore: true });
  });
});
