import type { ComponentType } from "react";
import { createBrowserRouter, Navigate, type RouteObject } from "react-router";
import { RedirectIfAuthenticated, RequireAuth } from "@/features/auth/guards";
import { SplashScreen } from "@/components/SplashScreen";
import { AppShell } from "@/layouts/AppShell";
import { NotFoundPage, RouteErrorPage } from "./errorPages";

// Each page is its own chunk, loaded when it is first visited.
const page = (load: () => Promise<{ default: ComponentType }>): Pick<RouteObject, "lazy"> => ({
  lazy: async () => ({ Component: (await load()).default }),
});

export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    // Shown while the chunk of the first page loads.
    hydrateFallbackElement: <SplashScreen />,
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

export const createRouter = () => createBrowserRouter(routes);
