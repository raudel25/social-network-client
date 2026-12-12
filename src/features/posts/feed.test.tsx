import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { makePost, makeProfile, makeSession } from "@/test/fixtures";
import { renderApp } from "@/test/renderApp";
import { API, fail, http, ok, server } from "@/test/server";

const session = makeSession();
const emptyPage = { page: 1, limit: 10, totalRows: 0, totalPages: 0, rows: [] };

beforeEach(() => {
  server.use(http.get(`${API}/profile`, () => ok(emptyPage)));
});

describe("the feed", () => {
  it("reads the next page from the cursor of the previous one", async () => {
    const first = makePost({ richText: { html: "<p>first page</p>", text: "first page" } });
    const second = makePost({ richText: { html: "<p>second page</p>", text: "second page" } });
    const cursors: (string | null)[] = [];

    server.use(
      http.get(`${API}/post`, ({ request }) => {
        const cursor = new URL(request.url).searchParams.get("cursor");
        cursors.push(cursor);
        return cursor === null
          ? ok({ rows: [first], nextCursor: first.id })
          : ok({ rows: [second], nextCursor: null });
      }),
    );
    const { user } = await renderApp({ route: "/home", session });

    expect(await screen.findByText("first page")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Load more" }));

    expect(await screen.findByText("second page")).toBeInTheDocument();
    expect(cursors).toEqual([null, String(first.id)]);
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });

  it("shows the posts of nobody as an empty state, not an empty page", async () => {
    server.use(http.get(`${API}/post`, () => ok({ rows: null, nextCursor: null })));
    await renderApp({ route: "/home", session });

    expect(await screen.findByText("You're all caught up")).toBeInTheDocument();
  });

  it("shows sanitized content", async () => {
    const post = makePost({
      richText: { html: `<p>hello<img src="x" onerror="alert(1)"></p>`, text: "hello" },
    });
    server.use(http.get(`${API}/post`, () => ok({ rows: [post], nextCursor: null })));
    await renderApp({ route: "/home", session });

    const article = await screen.findByRole("article", { name: `Post by ${post.profile.name}` });
    expect(article.querySelector("[onerror]")).toBeNull();
  });
});

describe("liking a post", () => {
  const post = makePost({ cantReactions: 4 });

  it("updates at once, before the API answers", async () => {
    let answer!: () => void;
    server.use(
      http.get(`${API}/post`, () => ok({ rows: [post], nextCursor: null })),
      http.post(
        `${API}/post/reaction/${post.id}`,
        () => new Promise((resolve) => (answer = () => resolve(ok()))),
      ),
      http.get(`${API}/profile/reactions/${post.id}`, () => ok(emptyPage)),
    );
    const { user } = await renderApp({ route: "/home", session });

    await user.click(await screen.findByRole("button", { name: "Like (4)" }));

    expect(screen.getByRole("button", { name: "Unlike (5)" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    answer();
  });

  it("goes back and says why when the API fails", async () => {
    server.use(
      http.get(`${API}/post`, () => ok({ rows: [post], nextCursor: null })),
      http.post(`${API}/post/reaction/${post.id}`, () => fail(500, "Something broke")),
      http.get(`${API}/profile/reactions/${post.id}`, () => ok(emptyPage)),
    );
    const { user } = await renderApp({ route: "/home", session });

    await user.click(await screen.findByRole("button", { name: "Like (4)" }));

    expect(await screen.findByText("Something broke")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Like (4)" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
});

describe("following from a post", () => {
  it("updates every post of the author", async () => {
    const author = makeProfile({ name: "Grace Hopper", username: "grace" });
    const posts = [makePost({ profile: author }), makePost({ profile: author })];
    server.use(
      http.get(`${API}/post`, () => ok({ rows: posts, nextCursor: null })),
      http.post(`${API}/profile/followUnFollow/${author.id}`, () => ok()),
      http.get(`${API}/profile/followed/grace`, () => ok(emptyPage)),
      http.get(`${API}/profile/follower/ada`, () => ok(emptyPage)),
    );
    const { user } = await renderApp({ route: "/home", session });

    const [first] = await screen.findAllByRole("article", { name: "Post by Grace Hopper" });
    await user.click(within(first).getByRole("button", { name: "More options" }));
    await user.click(await screen.findByRole("menuitem", { name: "Follow @grace" }));

    // Both posts now offer to unfollow.
    for (const article of screen.getAllByRole("article", { name: "Post by Grace Hopper" })) {
      await user.click(within(article).getByRole("button", { name: "More options" }));
      expect(await screen.findByRole("menuitem", { name: "Unfollow @grace" })).toBeInTheDocument();
      await user.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    }
  });
});
