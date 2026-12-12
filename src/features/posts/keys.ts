export const postKeys = {
  all: ["posts"] as const,
  feed: () => [...postKeys.all, "feed"] as const,
  byUser: (username: string) => [...postKeys.all, "user", username] as const,
  rePosts: (id: number) => [...postKeys.all, "rePosts", id] as const,
  detail: (id: number) => [...postKeys.all, "detail", id] as const,
};
