/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/BeforeInstallPromptEvent
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/@media/display-mode
 * @see https://react.dev/reference/react/useSyncExternalStore
 */

/** Event with which the browser offers to install the app. */
interface InstallEvent extends Event {
  prompt: () => Promise<unknown>;
}

/** Way to install the app: a system window, or steps for the user in Safari. */
export type InstallWay = "prompt" | "phone" | "mac";

/** Event that opens the system window of the installation. */
let installEvent: InstallEvent | null = null;

/** Way to install the app in this browser. It is undefined until the browser is examined. */
let way: InstallWay | null | undefined;

/** Functions that learn about a change of the way. */
const listeners = new Set<() => void>();

/** Saves the way and tells the listeners about it. */
function setWay(value: InstallWay | null): void {
  way = value;
  for (const listener of listeners) {
    listener();
  }
}

/** Finds out how the user installs the app in Safari. */
function findSafariWay(): InstallWay | null {
  const { userAgent, maxTouchPoints } = navigator;
  const isInstalled = window.matchMedia("(display-mode: standalone)").matches;
  if (
    isInstalled ||
    !/Safari/.test(userAgent) ||
    /Chrom|Edg|Firefox/.test(userAgent)
  ) {
    return null;
  }
  if (/iP(hone|ad|od)/.test(userAgent)) {
    return "phone";
  }
  if (!/Macintosh/.test(userAgent)) {
    return null;
  }
  return maxTouchPoints > 0 ? "phone" : "mac";
}

/**
 * Subscribes to the way to install the app.
 *
 * - examines the browser at the first call and then watches its events
 * - returns a function that removes the listener
 */
export function subscribeToInstall(listener: () => void): () => void {
  listeners.add(listener);
  if (way === undefined) {
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      installEvent = event as InstallEvent;
      setWay("prompt");
    });
    window.addEventListener("appinstalled", () => setWay(null));
    setWay(findSafariWay());
  }
  return () => listeners.delete(listener);
}

/** Returns the way to install the app, or null if there is none. */
export function getInstallWay(): InstallWay | null {
  return way ?? null;
}

/** Opens the system window of the installation. The browser allows it once for each event. */
export async function promptInstall(): Promise<void> {
  const event = installEvent;
  if (event) {
    installEvent = null;
    setWay(null);
    await event.prompt();
  }
}
