/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { emptyState } from "plotno-sync/state";
import { useSyncExternalStore } from "react";
import type { Account } from "@/lib/types";
import { type LocalSnapshot, workspace } from "@/lib/workspace";

/** Data that a page has before it starts. */
const EMPTY: LocalSnapshot = {
  ...emptyState<Account>(),
  isLoaded: false,
  status: "syncing",
};

/** Returns the current data on the device and renders the component again after each change. */
export function useWorkspace(): LocalSnapshot {
  return useSyncExternalStore(
    (listener) => workspace().subscribe(listener),
    () => workspace().getSnapshot(),
    () => EMPTY,
  );
}
