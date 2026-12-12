import type { ComponentType } from "react";
import { createBrowserRouter, Navigate, type RouteObject } from "react-router-dom";
import { RedirectIfAuthenticated, RequireAuth } from "@/features/auth/guards";
import { AppShell } from "@/layouts/AppShell";
import { NotFoundPage, RouteErrorPage } from "./errorPages";

// Each page is its own chunk, loaded when it is first visited.
const page = (load: () => Promise<{ default: ComponentType }>): Pick<RouteObject, "lazy"> => ({
  lazy: async () => ({ Component: (await load()).default }),
});

export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    children: [
      {
        path: "auth",
        element: <RedirectIfAuthenticated />,
        children: [
          { path: "login", ...page(() => import("@/features/auth/SignInPage")) },
          { path: "register", ...page(() => import("@/features/auth/SignUpPage")) },
          { index: true, element: <Navigate to="login" replace /> },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppShell />,
            children: [
              { index: true, element: <Navigate to="/home" replace /> },
              { path: "home", ...page(() => import("@/features/posts/FeedPage")) },
              { path: "search", ...page(() => import("@/features/profiles/SearchPage")) },
              {
                path: "profile/:username",
                ...page(() => import("@/features/profiles/ProfilePage")),
              },
              { path: "post/:id", ...page(() => import("@/features/posts/PostPage")) },
              { path: "*", element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
];

// Opts in to the behavior of React Router 7 now, so upgrading changes nothing.
export const routerFuture = {
  v7_relativeSplatPath: true,
  v7_fetcherPersist: true,
  v7_normalizeFormMethod: true,
  v7_partialHydration: true,
  v7_skipActionErrorRevalidation: true,
} as const;

export const createRouter = () => createBrowserRouter(routes, { future: routerFuture });
