import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Profile } from "@/features/profiles/types";
import { setUnauthorizedHandler } from "@/lib/http";
import { tokenStorage } from "@/lib/token";
import { authApi } from "./api";
import type { Session } from "./types";

interface SessionValue {
  session: Session | null;
  // True while a stored token is being renewed on startup
  restoring: boolean;
  signIn: (session: Session, remember: boolean) => void;
  signOut: () => void;
  setProfile: (profile: Profile) => void;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [restoring, setRestoring] = useState(() => tokenStorage.get() !== null);

  // A stored token is exchanged for a fresh one, which also brings the
  // profile. If it expired, the 401 handler below drops it and the user signs
  // in again; any other failure keeps it for the next visit.
  useEffect(() => {
    if (!restoring) return;
    let cancelled = false;

    authApi
      .renew()
      .then((renewed) => {
        if (cancelled) return;
        tokenStorage.replace(renewed.token);
        setSession(renewed);
      })
      .catch(() => undefined)
      .finally(() => !cancelled && setRestoring(false));

    return () => {
      cancelled = true;
    };
  }, [restoring]);

  const signIn = useCallback((next: Session, remember: boolean) => {
    tokenStorage.set(next.token, remember);
    setSession(next);
  }, []);

  const signOut = useCallback(() => {
    tokenStorage.clear();
    setSession(null);
    // Nothing read as this user may be shown to the next one.
    queryClient.clear();
  }, [queryClient]);

  const setProfile = useCallback(
    (profile: Profile) => setSession((current) => current && { ...current, profile }),
    [],
  );

  useEffect(() => {
    setUnauthorizedHandler(signOut);
    return () => setUnauthorizedHandler(undefined);
  }, [signOut]);

  const value = useMemo(
    () => ({ session, restoring, signIn, signOut, setProfile }),
    [session, restoring, signIn, signOut, setProfile],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside a SessionProvider");
  return value;
}

// For the pages behind RequireAuth, where there is always a session.
export function useCurrentUser(): Session {
  const { session } = useSession();
  if (!session) throw new Error("useCurrentUser must be used behind RequireAuth");
  return session;
}
