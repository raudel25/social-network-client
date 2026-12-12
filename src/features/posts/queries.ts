import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { profileKeys } from "@/features/profiles/keys";
import { nextCursorParam, nextPageParam } from "@/lib/pagination";
import type { RichText } from "@/lib/richText";
import { postsApi } from "./api";
import { toggleReaction, updateCachedPosts, whenPost, type PostsData } from "./cache";
import { postKeys } from "./keys";
import type { NewPost, Post } from "./types";

export function useFeed() {
  return useInfiniteQuery({
    queryKey: postKeys.feed(),
    queryFn: ({ pageParam, signal }) => postsApi.feed(pageParam, signal),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: nextCursorParam,
    // The API leaves out the posts the viewer has already seen, so reading the
    // feed again would empty it. It is only read again on a new session.
    staleTime: Infinity,
  });
}

export function useUserPosts(username: string) {
  return useInfiniteQuery({
    queryKey: postKeys.byUser(username),
    queryFn: ({ pageParam, signal }) => postsApi.byUser(username, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: nextPageParam,
  });
}

export function useRePosts(id: number) {
  return useInfiniteQuery({
    queryKey: postKeys.rePosts(id),
    queryFn: ({ pageParam, signal }) => postsApi.rePosts(id, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: nextPageParam,
  });
}

export function usePost(id: number) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: ({ signal }) => postsApi.get(id, signal),
  });
}

// Optimistic: the heart changes at once everywhere the post is shown, and goes
// back if the request fails.
export function useToggleReaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (post: Post) => postsApi.toggleReaction(post.id),
    onMutate: async (post) => {
      await queryClient.cancelQueries({ queryKey: postKeys.all });
      const snapshot = queryClient.getQueriesData<PostsData>({ queryKey: postKeys.all });
      updateCachedPosts(queryClient, whenPost(post.id, toggleReaction));
      return { snapshot };
    },
    onError: (_error, _post, context) => {
      context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: (_data, _error, post) =>
      queryClient.invalidateQueries({ queryKey: profileKeys.reactions(post.id) }),
  });
}

export function useCreatePost(username: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (post: NewPost) => postsApi.create(post),
    meta: { successMessage: "Your post was published" },
    onSuccess: (_data, { rePostId }) => {
      if (rePostId !== undefined) {
        updateCachedPosts(
          queryClient,
          whenPost(rePostId, (post) => ({ ...post, cantRePosts: post.cantRePosts + 1 })),
        );
        void queryClient.invalidateQueries({ queryKey: postKeys.rePosts(rePostId) });
      }
      // Not the feed: see useFeed.
      return queryClient.invalidateQueries({ queryKey: postKeys.byUser(username) });
    },
  });
}

export function useComment(postId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (richText: RichText) => postsApi.comment(postId, richText),
    onSuccess: () => {
      updateCachedPosts(
        queryClient,
        whenPost(postId, (post) => ({ ...post, cantMessages: post.cantMessages + 1 })),
      );
      // The API does not return the comment: read the post again for its id and date.
      return queryClient.invalidateQueries({ queryKey: postKeys.detail(postId) });
    },
  });
}
