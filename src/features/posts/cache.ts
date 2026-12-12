import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import type { Profile } from "@/features/profiles/types";
import { postKeys } from "./keys";
import type { Post } from "./types";

// What the queries under `postKeys.all` hold: a single post, or the pages of
// a list (with page numbers or with a cursor).
export type PostsData = Post | InfiniteData<{ rows: Post[] | null }>;

// Applies `update` to every copy of a post in a cached value, including the
// copy embedded as the original of a repost.
export function updatePosts<T extends PostsData>(
  data: T | undefined,
  update: (post: Post) => Post,
): T | undefined {
  if (!data) return data;

  const apply = (post: Post): Post =>
    update(post.rePost ? { ...post, rePost: update(post.rePost) } : post);

  if ("pages" in data) {
    return {
      ...data,
      pages: data.pages.map((page) => ({ ...page, rows: page.rows?.map(apply) ?? page.rows })),
    };
  }
  return apply(data) as T;
}

export const whenPost =
  (id: number, update: (post: Post) => Post) =>
  (post: Post): Post =>
    post.id === id ? update(post) : post;

export const toggleReaction = (post: Post): Post => ({
  ...post,
  reaction: !post.reaction,
  cantReactions: post.cantReactions + (post.reaction ? -1 : 1),
});

// Updates a profile wherever a post shows it: as author, as author of the
// original, or as author of a comment.
export const withProfile =
  (id: number, update: (profile: Profile) => Profile) =>
  (post: Post): Post => ({
    ...post,
    profile: post.profile.id === id ? update(post.profile) : post.profile,
    messages:
      post.messages?.map((message) =>
        message.profile.id === id ? { ...message, profile: update(message.profile) } : message,
      ) ?? post.messages,
  });

// Applies `update` to every cached copy of every post.
export function updateCachedPosts(queryClient: QueryClient, update: (post: Post) => Post) {
  queryClient.setQueriesData<PostsData>({ queryKey: postKeys.all }, (data) =>
    updatePosts(data, update),
  );
}
