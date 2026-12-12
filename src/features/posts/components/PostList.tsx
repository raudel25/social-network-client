import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { InfiniteList } from "@/components/InfiniteList";
import type { Post } from "../types";
import { PostCard } from "./PostCard";
import { PostSkeleton } from "./PostSkeleton";

interface PostListProps {
  query: UseInfiniteQueryResult<InfiniteData<{ rows: Post[] | null }>>;
  empty: { title: string; description?: string };
}

export function PostList({ query, empty }: PostListProps) {
  return (
    <InfiniteList
      query={query}
      renderItem={(post) => <PostCard post={post} />}
      skeleton={<PostSkeleton />}
      empty={empty}
    />
  );
}
