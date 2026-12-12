import { screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { makePost, makeSession } from "@/test/fixtures";
import { renderApp } from "@/test/renderApp";
import { API, fail, http, ok, server } from "@/test/server";
import type { Comment, Post } from "./types";

const session = makeSession();

beforeEach(() => {
  server.use(
    http.get(`${API}/profile`, () =>
      ok({ page: 1, limit: 10, totalRows: 0, totalPages: 0, rows: [] }),
    ),
  );
});

describe("a post", () => {
  it("takes a comment and shows it once the API has it", async () => {
    let post: Post = makePost({ messages: [] });
    let sent: unknown = null;
    server.use(
      http.get(`${API}/post/${post.id}`, () => ok(post)),
      http.post(`${API}/post/message/${post.id}`, async ({ request }) => {
        sent = await request.json();
        const comment: Comment = {
          id: 1,
          profile: session.profile,
          richText: { html: "<p>&lt;b&gt;nice&lt;/b&gt;</p>", text: "<b>nice</b>" },
          date: new Date().toISOString(),
        };
        post = { ...post, cantMessages: 1, messages: [comment] };
        return ok();
      }),
    );
    const { user } = await renderApp({ route: `/post/${post.id}`, session });

    await user.type(await screen.findByRole("textbox", { name: "Write a comment" }), "<b>nice</b>");
    await user.click(screen.getByRole("button", { name: "Reply" }));

    // Sent escaped, shown as text.
    expect(sent).toEqual({
      richText: { html: "<p>&lt;b&gt;nice&lt;/b&gt;</p>", text: "<b>nice</b>" },
    });
    const comments = await within(screen.getByRole("main")).findByRole("list");
    expect(await within(comments).findByText("<b>nice</b>")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Comments · 1" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Write a comment" })).toHaveValue("");
  });

  it("says so when it does not exist", async () => {
    server.use(http.get(`${API}/post/999`, () => fail(404, "Not found post")));
    await renderApp({ route: "/post/999", session });

    expect(await screen.findByText("This post doesn't exist")).toBeInTheDocument();
  });

  it("does not ask the API for ids that are not numbers", async () => {
    await renderApp({ route: "/post/abc", session });

    expect(await screen.findByText("This post doesn't exist")).toBeInTheDocument();
  });
});
