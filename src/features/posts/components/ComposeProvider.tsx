import {
  createContext,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Post } from "../types";

// The editor is most of the weight of the app: it loads on the first post.
const ComposePostDialog = lazy(() =>
  import("./ComposePostDialog").then((module) => ({ default: module.ComposePostDialog })),
);

interface ComposeValue {
  // Opens the dialog to write a post, or to repost `rePost` with a comment.
  compose: (rePost?: Post) => void;
}

const ComposeContext = createContext<ComposeValue | null>(null);

// A single compose dialog for the whole app, opened from the navigation, the
// floating button on phones, or the repost button of any post.
export function ComposeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; rePost?: Post; key: number }>({
    open: false,
    key: 0,
  });

  const compose = useCallback(
    (rePost?: Post) => setState((current) => ({ open: true, rePost, key: current.key + 1 })),
    [],
  );
  const value = useMemo(() => ({ compose }), [compose]);

  return (
    <ComposeContext.Provider value={value}>
      {children}
      {/* A new key per opening starts every post from an empty form. */}
      {state.key > 0 && (
        <Suspense>
          <ComposePostDialog
            key={state.key}
            open={state.open}
            rePost={state.rePost}
            onClose={() => setState((current) => ({ ...current, open: false }))}
          />
        </Suspense>
      )}
    </ComposeContext.Provider>
  );
}

export function useCompose(): ComposeValue {
  const value = useContext(ComposeContext);
  if (!value) throw new Error("useCompose must be used inside a ComposeProvider");
  return value;
}
