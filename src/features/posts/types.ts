import type { Profile } from "@/features/profiles/types";
import type { RichText } from "@/lib/richText";

export interface Comment {
  id: number;
  profile: Profile;
  richText: RichText;
  date: string;
}

export interface Post {
  id: number;
  profile: Profile;
  richText: RichText | null;
  photoId: number | null;
  // The original post when this one is a repost
  rePost: Post | null;
  // Whether the viewer reacted to it
  reaction: boolean;
  cantReactions: number;
  cantMessages: number;
  cantRePosts: number;
  // Only filled when the post is read by id
  messages: Comment[] | null;
  date: string;
}

export interface NewPost {
  richText: RichText;
  photoId?: number;
  rePostId?: number;
}
