import { screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeSession } from "@/test/fixtures";
import { renderApp } from "@/test/renderApp";
import { API, fail, http, ok, server } from "@/test/server";

const session = makeSession();

// The pages behind the sign in, with nothing to show.
const emptyApp = () =>
  server.use(
    http.get(`${API}/post`, () => ok({ rows: [], nextCursor: null })),
    http.get(`${API}/profile`, () =>
      ok({ page: 1, limit: 10, totalRows: 0, totalPages: 0, rows: [] }),
    ),
    http.get(`${API}/profile/user/ada`, () => ok(session.profile)),
    http.get(`${API}/post/user/ada`, () =>
      ok({ page: 1, limit: 10, totalRows: 0, totalPages: 0, rows: [] }),
    ),
  );

describe("signing in", () => {
  it("sends a signed-out user to sign in and back to the page they asked for", async () => {
    emptyApp();
    server.use(http.post(`${API}/auth/login`, () => ok(session)));
    const { user, location } = await renderApp({ route: "/profile/ada" });

    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();

    await user.type(screen.getByLabelText("Username or email"), "ada");
    await user.type(screen.getByLabelText("Password"), "analytical");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await waitFor(() => expect(location().pathname).toBe("/profile/ada"));
    expect(localStorage.getItem("token")).toBe(session.token);
  });

  it("keeps the token only for the tab without 'Keep me signed in'", async () => {
    emptyApp();
    server.use(http.post(`${API}/auth/login`, () => ok(session)));
    const { user } = await renderApp({ route: "/auth/login" });

    await user.type(await screen.findByLabelText("Username or email"), "ada");
    await user.type(screen.getByLabelText("Password"), "analytical");
    await user.click(screen.getByLabelText("Keep me signed in"));
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    await screen.findByRole("main");
    expect(sessionStorage.getItem("token")).toBe(session.token);
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("shows the error of the API in the form", async () => {
    server.use(http.post(`${API}/auth/login`, () => fail(401, "Invalid username or password")));
    const { user } = await renderApp({ route: "/auth/login" });

    await user.type(await screen.findByLabelText("Username or email"), "ada");
    await user.type(screen.getByLabelText("Password"), "wrong");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid username or password");
  });

  it("validates before sending anything", async () => {
    const { user } = await renderApp({ route: "/auth/login" });

    await user.click(await screen.findByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Enter your username or email")).toBeInTheDocument();
    expect(screen.getByText("Enter your password")).toBeInTheDocument();
  });
});

describe("signing up", () => {
  it("checks the password and its confirmation", async () => {
    const { user } = await renderApp({ route: "/auth/register" });

    await user.type(await screen.findByLabelText(/^Password/), "short");
    await user.type(screen.getByLabelText(/^Confirm password/), "other");
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("At least 8 characters")).toBeInTheDocument();
    expect(screen.getByText("The passwords don't match")).toBeInTheDocument();
  });
});

describe("a stored session", () => {
  it("is renewed on startup and skips the sign in", async () => {
    emptyApp();
    const { location } = await renderApp({ route: "/auth/login", session });

    await waitFor(() => expect(location().pathname).toBe("/home"));
  });

  it("is dropped when the API rejects it", async () => {
    localStorage.setItem("token", "expired");
    server.use(http.post(`${API}/auth/renew`, () => fail(401, "Invalid token")));
    await renderApp({ route: "/home" });

    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("ends on sign out, with nothing of it left behind", async () => {
    emptyApp();
    const { user, queryClient } = await renderApp({ route: "/home", session });

    await user.click(screen.getAllByRole("button", { name: "Account" })[0]);
    await user.click(await screen.findByRole("menuitem", { name: /Sign out/ }));

    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
  });
});
