import { screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { makePost, makeProfile, makeSession } from "@/test/fixtures";
import { renderApp } from "@/test/renderApp";
import { API, fail, http, ok, server } from "@/test/server";

const session = makeSession();
const page = <T,>(rows: T[]) => ({
  page: 1,
  limit: 10,
  totalRows: rows.length,
  totalPages: 1,
  rows,
});
const grace = makeProfile({ name: "Grace Hopper", username: "grace" });

beforeEach(() => {
  server.use(http.get(`${API}/profile`, () => ok(page([]))));
});

describe("a profile", () => {
  it("shows its posts and can be followed", async () => {
    server.use(
      http.get(`${API}/profile/user/grace`, () => ok(grace)),
      http.get(`${API}/post/user/grace`, () =>
        ok(page([makePost({ profile: grace, richText: { html: "<p>COBOL</p>", text: "COBOL" } })])),
      ),
      http.post(`${API}/profile/followUnFollow/${grace.id}`, () => ok()),
      http.get(`${API}/profile/followed/grace`, () => ok(page([]))),
      http.get(`${API}/profile/follower/ada`, () => ok(page([]))),
    );
    const { user } = await renderApp({ route: "/profile/grace", session });

    expect(await screen.findByRole("heading", { name: "Grace Hopper", level: 2 })).toBeVisible();
    expect(await screen.findByText("COBOL")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Follow @grace" }));
    expect(await screen.findByRole("button", { name: "Unfollow @grace" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("keeps the tab in the URL", async () => {
    server.use(
      http.get(`${API}/profile/user/grace`, () => ok(grace)),
      http.get(`${API}/post/user/grace`, () => ok(page([]))),
      http.get(`${API}/profile/followed/grace`, () => ok(page([makeProfile({ name: "Alan" })]))),
    );
    const { user, location } = await renderApp({ route: "/profile/grace", session });

    await user.click(await screen.findByRole("tab", { name: "Followers" }));

    expect(await screen.findByText("Alan")).toBeInTheDocument();
    expect(location().search).toBe("?tab=followers");
  });

  it("offers to edit it, not to follow it, when it is yours", async () => {
    server.use(
      http.get(`${API}/profile/user/ada`, () => ok(session.profile)),
      http.get(`${API}/post/user/ada`, () => ok(page([]))),
    );
    await renderApp({ route: "/profile/ada", session });

    expect(await screen.findByRole("button", { name: "Edit profile" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Follow/ })).not.toBeInTheDocument();
  });

  it("says so when it does not exist", async () => {
    server.use(http.get(`${API}/profile/user/nobody`, () => fail(404, "Profile not found")));
    await renderApp({ route: "/profile/nobody", session });

    expect(await screen.findByText("This account doesn't exist")).toBeInTheDocument();
  });
});

describe("search", () => {
  it("goes to /search?q= and lists the profiles found", async () => {
    let searched: string | null = null;
    server.use(
      http.get(`${API}/post`, () => ok({ rows: [], nextCursor: null })),
      http.get(`${API}/profile/search`, ({ request }) => {
        searched = new URL(request.url).searchParams.get("search");
        return ok(page([grace]));
      }),
    );
    const { user, location } = await renderApp({ route: "/search", session });

    // The sidebar has a search field too.
    const main = within(screen.getByRole("main"));
    await user.type(main.getByRole("textbox", { name: "Search people" }), "grace{Enter}");

    expect(await main.findByText("Grace Hopper")).toBeInTheDocument();
    expect(location().search).toBe("?q=grace");
    expect(searched).toBe("grace");
  });
});
