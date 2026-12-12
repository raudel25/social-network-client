import type { InfiniteData } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { toggleFollow } from "@/features/profiles/cache";
import { makePost, makeProfile } from "@/test/fixtures";
import { toggleReaction, updatePosts, whenPost, withProfile } from "./cache";
import type { Post } from "./types";

const pages = (...rows: Post[][]): InfiniteData<{ rows: Post[] | null }> => ({
  pages: rows.map((r) => ({ rows: r })),
  pageParams: rows.map((_, index) => index),
});

describe("updatePosts", () => {
  it("updates the post in every page of a list", () => {
    const target = makePost({ cantReactions: 2 });
    const other = makePost();
    const data = pages([other], [target]);

    const updated = updatePosts(data, whenPost(target.id, toggleReaction));

    expect(updated?.pages[1]?.rows?.[0]).toMatchObject({ reaction: true, cantReactions: 3 });
    expect(updated?.pages[0]?.rows?.[0]).toEqual(other);
  });

  it("updates the copy embedded as the original of a repost", () => {
    const original = makePost();
    const repost = makePost({ rePost: original });

    const updated = updatePosts(pages([repost]), whenPost(original.id, toggleReaction));

    expect(updated?.pages[0]?.rows?.[0]?.rePost?.reaction).toBe(true);
    expect(updated?.pages[0]?.rows?.[0]?.reaction).toBe(false);
  });

  it("updates a single post", () => {
    const post = makePost({ reaction: true, cantReactions: 1 });
    expect(updatePosts(post, whenPost(post.id, toggleReaction))).toMatchObject({
      reaction: false,
      cantReactions: 0,
    });
  });

  it("keeps empty pages, which the API sends as null", () => {
    const data = pages([]);
    data.pages[0].rows = null;
    expect(updatePosts(data, toggleReaction)?.pages[0]?.rows).toBeNull();
  });
});

describe("withProfile", () => {
  it("updates the profile as author of posts, originals and comments", () => {
    const author = makeProfile();
    const comment = { id: 1, profile: author, richText: { html: "", text: "" }, date: "" };
    const post = makePost({
      profile: author,
      rePost: makePost({ profile: author }),
      messages: [comment],
    });

    const updated = updatePosts(post, withProfile(author.id, toggleFollow));

    expect(updated?.profile.follow).toBe(true);
    expect(updated?.rePost?.profile.follow).toBe(true);
    expect(updated?.messages?.[0]?.profile.follow).toBe(true);
  });
});
