import { Box, Button, CircularProgress } from "@mui/material";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { Fragment, useEffect, type ReactNode } from "react";
import { useInView } from "@/hooks/useInView";
import { flattenPages } from "@/lib/pagination";
import { EmptyState } from "./EmptyState";
import { ErrorState } from "./ErrorState";

interface InfiniteListProps<T extends { id: number }> {
  query: UseInfiniteQueryResult<InfiniteData<{ rows: T[] | null }>>;
  renderItem: (item: T) => ReactNode;
  skeleton: ReactNode;
  empty: { title: string; description?: string };
}

// A list read page by page: the next page loads when its end gets near the
// screen. The button is there for keyboards and for when the observer does
// not fire.
export function InfiniteList<T extends { id: number }>({
  query,
  renderItem,
  skeleton,
  empty,
}: InfiniteListProps<T>) {
  const { data, error, isPending, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } = query;
  const { ref, inView } = useInView<HTMLDivElement>();

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isPending) {
    return (
      <Box aria-busy="true" aria-label="Loading">
        {skeleton}
        {skeleton}
        {skeleton}
      </Box>
    );
  }

  // A failed next page keeps the rows already shown.
  if (error && !data) return <ErrorState error={error} onRetry={() => void refetch()} />;

  const items = flattenPages(data);
  if (items.length === 0) return <EmptyState {...empty} />;

  return (
    <Box component="section" aria-live="polite">
      {items.map((item) => (
        <Fragment key={item.id}>{renderItem(item)}</Fragment>
      ))}
      <Box ref={ref} sx={{ display: "flex", justifyContent: "center", py: 2 }}>
        {isFetchingNextPage ? (
          <CircularProgress size={24} aria-label="Loading more" />
        ) : (
          hasNextPage && <Button onClick={() => void fetchNextPage()}>Load more</Button>
        )}
      </Box>
    </Box>
  );
}
