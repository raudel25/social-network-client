import { Box, Button } from "@mui/material";
import { Link as RouterLink, useRouteError } from "react-router-dom";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Not found" back />
      <EmptyState
        title="This page doesn't exist"
        action={
          <Button component={RouterLink} to="/home" variant="contained" sx={{ mt: 1 }}>
            Go home
          </Button>
        }
      />
    </>
  );
}

// Something threw while rendering a route, or a page chunk failed to load
// (usually a new deploy): reloading fixes both.
export function RouteErrorPage() {
  const error = useRouteError();
  if (import.meta.env.DEV) console.error(error);

  return (
    <Box sx={{ minHeight: "100dvh", display: "grid", placeItems: "center" }}>
      <EmptyState
        title="Something went wrong"
        description="An unexpected error happened. Reloading the page usually fixes it."
        action={
          <Button variant="contained" onClick={() => window.location.reload()} sx={{ mt: 1 }}>
            Reload
          </Button>
        }
      />
    </Box>
  );
}
