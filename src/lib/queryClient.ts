import { MutationCache, QueryClient } from "@tanstack/react-query";
import { enqueueSnackbar } from "notistack";
import { ApiError } from "./http";

declare module "@tanstack/react-query" {
  interface Register {
    defaultError: Error;
    mutationMeta: {
      // Shown in a snackbar when the mutation succeeds
      successMessage?: string;
      // The component shows the error itself (forms), so no snackbar
      inlineError?: boolean;
    };
  }
}

// A 4xx will answer the same the next time: only network and server errors
// are retried.
const isRetryable = (error: Error) =>
  !(error instanceof ApiError && error.status >= 400 && error.status < 500);

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (failures, error) => isRetryable(error) && failures < 2,
      },
    },
    // Failed queries are shown where their data would be; failed mutations
    // usually have no such place, so they end in a snackbar.
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (!mutation.meta?.inlineError) enqueueSnackbar(error.message, { variant: "error" });
      },
      onSuccess: (_data, _variables, _context, mutation) => {
        const message = mutation.meta?.successMessage;
        if (message) enqueueSnackbar(message, { variant: "success" });
      },
    }),
  });
}
