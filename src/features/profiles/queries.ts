import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "@/features/auth/session";
import { updateCachedPosts, withProfile } from "@/features/posts/cache";
import { postKeys } from "@/features/posts/keys";
import { nextPageParam } from "@/lib/pagination";
import { profilesApi } from "./api";
import { toggleFollow, updateProfiles, type ProfilesData } from "./cache";
import { profileKeys } from "./keys";
import type { Profile, ProfileUpdate } from "./types";

export function useProfile(username: string) {
  return useQuery({
    queryKey: profileKeys.detail(username),
    queryFn: ({ signal }) => profilesApi.get(username, signal),
  });
}

// The lists of profiles share their shape; only the request changes.
function useProfileList(
  queryKey: readonly unknown[],
  load: (page: number, signal: AbortSignal) => ReturnType<typeof profilesApi.suggestions>,
  enabled = true,
) {
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) => load(pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: nextPageParam,
    enabled,
  });
}

export const useSuggestions = () =>
  useProfileList(profileKeys.suggestions(), (page, signal) =>
    profilesApi.suggestions(page, signal),
  );

export const useProfileSearch = (search: string) =>
  useProfileList(
    profileKeys.search(search),
    (page, signal) => profilesApi.search(search, page, signal),
    search.length > 0,
  );

export const useFollowers = (username: string) =>
  useProfileList(profileKeys.followers(username), (page, signal) =>
    profilesApi.followers(username, page, signal),
  );

export const useFollowing = (username: string) =>
  useProfileList(profileKeys.following(username), (page, signal) =>
    profilesApi.following(username, page, signal),
  );

export const useReactions = (postId: number) =>
  useProfileList(profileKeys.reactions(postId), (page, signal) =>
    profilesApi.reactions(postId, page, signal),
  );

// Optimistic, like reactions: the button changes everywhere the profile is
// shown (lists, its page, the posts it wrote) and goes back on failure.
export function useToggleFollow() {
  const queryClient = useQueryClient();
  const { session } = useSession();

  return useMutation({
    mutationFn: (profile: Profile) => profilesApi.toggleFollow(profile.id),
    onMutate: async (profile) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: profileKeys.all }),
        queryClient.cancelQueries({ queryKey: postKeys.all }),
      ]);
      const snapshot = [
        ...queryClient.getQueriesData({ queryKey: profileKeys.all }),
        ...queryClient.getQueriesData({ queryKey: postKeys.all }),
      ];

      queryClient.setQueriesData<ProfilesData>({ queryKey: profileKeys.all }, (data) =>
        updateProfiles(data, profile.id, toggleFollow),
      );
      updateCachedPosts(queryClient, withProfile(profile.id, toggleFollow));
      return { snapshot };
    },
    onError: (_error, _profile, context) => {
      context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
    },
    onSettled: (_data, _error, profile) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: profileKeys.followers(profile.username) }),
        session &&
          queryClient.invalidateQueries({ queryKey: profileKeys.following(session.username) }),
      ]),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { session, setProfile } = useSession();

  return useMutation({
    mutationFn: (update: ProfileUpdate) => profilesApi.update(update),
    meta: { successMessage: "Your profile was updated" },
    onSuccess: (_data, update) => {
      if (!session) return;
      const profile = { ...session.profile, ...update };

      setProfile(profile);
      queryClient.setQueryData(profileKeys.detail(session.username), profile);
      updateCachedPosts(
        queryClient,
        withProfile(profile.id, (old) => ({ ...old, ...update })),
      );
    },
  });
}
