import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useSession } from "./session";

export interface RedirectState {
  from?: string;
}

// The app's pages: without a session, go to sign in and come back after.
export function RequireAuth() {
  const { session } = useSession();
  const location = useLocation();

  if (!session) {
    const state: RedirectState = { from: location.pathname + location.search };
    return <Navigate to="/auth/login" replace state={state} />;
  }
  return <Outlet />;
}

// Sign in and sign up: with a session there is nothing to do there. This is
// also what leaves them after signing in, to the page that sent the user here.
export function RedirectIfAuthenticated() {
  const { session } = useSession();
  const from = (useLocation().state as RedirectState | null)?.from ?? "/home";
  return session ? <Navigate to={from} replace /> : <Outlet />;
}
