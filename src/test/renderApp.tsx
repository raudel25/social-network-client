import { type QueryClient } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter } from "react-router-dom";
import { AppProviders, AppRoutes } from "@/app/App";
import { routerFuture, routes } from "@/app/router";
import type { Session } from "@/features/auth/types";
import { createQueryClient } from "@/lib/queryClient";
import { API, http, ok, server } from "./server";

interface Options {
  route?: string;
  // Signed in as this user: a stored token that /auth/renew accepts
  session?: Session;
}

// Mounts the whole app (providers, routes, guards) at `route`.
export async function renderApp({ route = "/", session }: Options = {}) {
  if (session) {
    localStorage.setItem("token", session.token);
    server.use(http.post(`${API}/auth/renew`, () => ok(session)));
  }

  const queryClient: QueryClient = createQueryClient();
  queryClient.setDefaultOptions({
    queries: { ...queryClient.getDefaultOptions().queries, retry: false },
  });

  let router!: ReturnType<typeof createMemoryRouter>;
  const createRouter = () =>
    (router = createMemoryRouter(routes, { initialEntries: [route], future: routerFuture }));

  const user = userEvent.setup();
  render(
    <AppProviders queryClient={queryClient}>
      <AppRoutes createRouter={createRouter} />
    </AppProviders>,
  );

  // Waits for the session to be restored.
  if (session) await screen.findByRole("main");

  return { user, queryClient, location: () => router.state.location };
}
