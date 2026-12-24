/**
 * @see https://nextjs.org/docs/app/getting-started/linking-and-navigating#native-history-api
 * @see https://react.dev/reference/react/useSyncExternalStore
 */
import { useSyncExternalStore } from "react";

/** Event of the window about a new address without a request to the server. */
const NAVIGATION_EVENT = "kolas:navigation";

/** Returns the current address without the origin. */
function readAddress(): string {
  return window.location.pathname + window.location.search;
}

/** Calls a listener after every change of the address. */
function subscribe(listener: () => void): () => void {
  window.addEventListener("popstate", listener);
  window.addEventListener(NAVIGATION_EVENT, listener);
  return () => {
    window.removeEventListener("popstate", listener);
    window.removeEventListener(NAVIGATION_EVENT, listener);
  };
}

/** Opens an address of the working part from the data on the device. */
export function navigate(address: string, isReplaced = false): void {
  if (isReplaced) {
    window.history.replaceState(null, "", address);
  } else {
    window.history.pushState(null, "", address);
  }
  window.dispatchEvent(new Event(NAVIGATION_EVENT));
}

/** Returns the current address. The first render uses the address that the server knows. */
export function useAddress(initial: string | null): string | null {
  return useSyncExternalStore(subscribe, readAddress, () => initial);
}
