export const profileKeys = {
  all: ["profiles"] as const,
  detail: (username: string) => [...profileKeys.all, "detail", username] as const,
  suggestions: () => [...profileKeys.all, "suggestions"] as const,
  search: (search: string) => [...profileKeys.all, "search", search] as const,
  followers: (username: string) => [...profileKeys.all, "followers", username] as const,
  following: (username: string) => [...profileKeys.all, "following", username] as const,
  reactions: (postId: number) => [...profileKeys.all, "reactions", postId] as const,
};
