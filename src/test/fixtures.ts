import type { Session } from "@/features/auth/types";
import type { Post } from "@/features/posts/types";
import type { Profile } from "@/features/profiles/types";

let nextId = 1;

export function makeProfile(overrides: Partial<Profile> = {}): Profile {
  const id = overrides.id ?? nextId++;
  return {
    id,
    name: `User ${id}`,
    username: `user${id}`,
    profilePhotoId: null,
    bannerPhotoId: null,
    richText: null,
    follow: false,
    ...overrides,
  };
}

export function makePost(overrides: Partial<Post> = {}): Post {
  const id = overrides.id ?? nextId++;
  return {
    id,
    profile: makeProfile(),
    richText: { html: `<p>Post ${id}</p>`, text: `Post ${id}` },
    photoId: null,
    rePost: null,
    reaction: false,
    cantReactions: 0,
    cantMessages: 0,
    cantRePosts: 0,
    messages: null,
    date: "2026-01-01T12:00:00Z",
    ...overrides,
  };
}

export function makeSession(overrides: Partial<Profile> = {}): Session {
  const profile = makeProfile({ name: "Ada Lovelace", username: "ada", ...overrides });
  return { token: "token-ada", username: profile.username, profile };
}
