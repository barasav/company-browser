/**
 * Shared types and utilities for company list (keyset pagination).
 * No server dependencies – safe to import from client components.
 */

export type CompanyListItem = { ico?: string; obchodniJmeno?: string };

export type Cursor = { obchodniJmeno: string; ico: string };

/** Extracts cursor and hasMore from subjekty for keyset pagination. */
export function getCursorAndHasMore(
  subjekty: CompanyListItem[],
  pageSize: number
): { cursor: Cursor | null; hasMore: boolean } {
  const last = subjekty[subjekty.length - 1];
  const cursor: Cursor | null =
    last?.obchodniJmeno != null && last?.ico != null
      ? { obchodniJmeno: last.obchodniJmeno, ico: last.ico }
      : null;
  const hasMore = subjekty.length === pageSize;
  return { cursor, hasMore };
}
