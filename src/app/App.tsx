import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { SnackbarProvider } from "notistack";
import { useState, type ReactNode } from "react";
import { RouterProvider } from "react-router-dom";
import { SplashScreen } from "@/components/SplashScreen";
import { SessionProvider, useSession } from "@/features/auth/session";
import { createQueryClient } from "@/lib/queryClient";
import { ColorModeProvider } from "./ColorModeProvider";
import { createRouter } from "./router";

type Router = ReturnType<typeof createRouter>;

export function App() {
  const [queryClient] = useState(createQueryClient);

  return (
    <AppProviders queryClient={queryClient}>
      <AppRoutes createRouter={createRouter} />
      <ReactQueryDevtools buttonPosition="bottom-left" />
    </AppProviders>
  );
}

// Everything but the router, so tests can mount the app with a memory router.
export function AppProviders({
  queryClient,
  children,
}: {
  queryClient: QueryClient;
  children: ReactNode;
}) {
  return (
    <QueryClientProvider client={queryClient}>
      <ColorModeProvider>
        <SnackbarProvider
          maxSnack={3}
          autoHideDuration={4000}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <SessionProvider>{children}</SessionProvider>
        </SnackbarProvider>
      </ColorModeProvider>
    </QueryClientProvider>
  );
}

// The routes wait for the stored session, so a signed-in user never sees the
// sign-in page flash on reload.
export function AppRoutes({ createRouter }: { createRouter: () => Router }) {
  const { restoring } = useSession();
  const [router] = useState(createRouter);

  if (restoring) return <SplashScreen />;
  return <RouterProvider router={router} future={{ v7_startTransition: true }} />;
}
