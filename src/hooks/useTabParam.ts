import { useSearchParams } from "react-router-dom";

// The selected tab lives in `?tab=`, so it survives a reload and can be linked.
export function useTabParam<T extends string>(tabs: readonly T[]): [T, (tab: T) => void] {
  const [searchParams, setSearchParams] = useSearchParams();
  const current = searchParams.get("tab");
  const tab = tabs.find((t) => t === current) ?? tabs[0];

  const setTab = (next: T) => setSearchParams({ tab: next }, { replace: true });

  return [tab, setTab];
}
