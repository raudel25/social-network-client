import type { InfiniteData } from "@tanstack/react-query";

export const PAGE_SIZE = 10;

// A page of a list that does not change while it is read (the posts of a
// profile, its followers...). The API sends `rows: null` for an empty page.
export interface Page<T> {
  limit: number;
  page: number;
  totalRows: number;
  totalPages: number;
  rows: T[] | null;
}

// A page of the feed, which changes while it is read: the next page starts
// after `nextCursor`, so new posts never shift it. It is null on the last page.
export interface CursorPage<T> {
  rows: T[] | null;
  nextCursor: number | null;
}

export const nextPageParam = (last: Page<unknown>) =>
  last.page < last.totalPages ? last.page + 1 : undefined;

export const nextCursorParam = (last: CursorPage<unknown>) => last.nextCursor ?? undefined;

export function flattenPages<T>(data: InfiniteData<{ rows: T[] | null }> | undefined): T[] {
  return data?.pages.flatMap((page) => page.rows ?? []) ?? [];
}
