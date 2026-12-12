import { http } from "@/lib/http";
import { PAGE_SIZE, type CursorPage, type Page } from "@/lib/pagination";
import type { RichText } from "@/lib/richText";
import type { NewPost, Post } from "./types";

const user = (username: string) => encodeURIComponent(username);

export const postsApi = {
  feed: (cursor: number | undefined, signal?: AbortSignal) =>
    http.get<CursorPage<Post>>("post", { limit: PAGE_SIZE, cursor }, signal),

  byUser: (username: string, page: number, signal?: AbortSignal) =>
    http.get<Page<Post>>(`post/user/${user(username)}`, { page, limit: PAGE_SIZE }, signal),

  rePosts: (id: number, page: number, signal?: AbortSignal) =>
    http.get<Page<Post>>(`post/rePost/${id}`, { page, limit: PAGE_SIZE }, signal),

  get: (id: number, signal?: AbortSignal) => http.get<Post>(`post/${id}`, undefined, signal),

  create: (post: NewPost) => http.post("post", post),

  toggleReaction: (id: number) => http.post(`post/reaction/${id}`),

  comment: (id: number, richText: RichText) => http.post(`post/message/${id}`, { richText }),
};
