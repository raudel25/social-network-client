import { http } from "@/lib/http";
import { PAGE_SIZE, type Page } from "@/lib/pagination";
import type { Profile, ProfileUpdate } from "./types";

const user = (username: string) => encodeURIComponent(username);
const paged = (page: number) => ({ page, limit: PAGE_SIZE });

export const profilesApi = {
  get: (username: string, signal?: AbortSignal) =>
    http.get<Profile>(`profile/user/${user(username)}`, undefined, signal),

  // Followed by the profiles the viewer follows
  suggestions: (page: number, signal?: AbortSignal) =>
    http.get<Page<Profile>>("profile", paged(page), signal),

  search: (search: string, page: number, signal?: AbortSignal) =>
    http.get<Page<Profile>>("profile/search", { search, ...paged(page) }, signal),

  // The API names these from the point of view of the other profile:
  // `followed/:username` are those who follow it.
  followers: (username: string, page: number, signal?: AbortSignal) =>
    http.get<Page<Profile>>(`profile/followed/${user(username)}`, paged(page), signal),

  following: (username: string, page: number, signal?: AbortSignal) =>
    http.get<Page<Profile>>(`profile/follower/${user(username)}`, paged(page), signal),

  reactions: (postId: number, page: number, signal?: AbortSignal) =>
    http.get<Page<Profile>>(`profile/reactions/${postId}`, paged(page), signal),

  update: (update: ProfileUpdate) => http.put("profile", update),

  toggleFollow: (id: number) => http.post(`profile/followUnFollow/${id}`),
};
