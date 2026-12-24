/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration
 * @see https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/controllerchange_event
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Cache
 */
import type { Locale } from "@/lib/locales";
import { APP_PATH } from "@/lib/paths";

/** Name of the cache that the service worker reads the language from. */
const SETTINGS_CACHE = "settings";

/** Address of the language in the cache. */
const LANGUAGE_ADDRESS = `${APP_PATH}/language`;

/** Message that makes a waiting service worker replace the running one. */
const ACTIVATE_MESSAGE = "activate";

/** Saves the language in which the service worker opens the app without a connection. */
export async function saveOfflineLanguage(locale: Locale): Promise<void> {
  const cache = await caches.open(SETTINGS_CACHE);
  await cache.put(LANGUAGE_ADDRESS, new Response(locale));
}

/**
 * Starts the service worker and watches for its new versions.
 *
 * - registers the service worker for the working part
 * - looks for a new version when the page becomes visible
 * - calls the listener when a new version is ready to replace the running one
 * - returns a function that stops the watch
 */
export function watchServiceWorker(
  onReady: (worker: ServiceWorker) => void,
): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const start = async () => {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: APP_PATH,
      updateViaCache: "none",
    });
    const check = () => {
      if (registration.waiting && registration.active && !signal.aborted) {
        onReady(registration.waiting);
      }
    };
    const follow = () =>
      registration.installing?.addEventListener("statechange", check, {
        signal,
      });
    check();
    follow();
    registration.addEventListener("updatefound", follow, { signal });
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.visibilityState === "visible") {
          registration.update().catch(() => {});
        }
      },
      { signal },
    );
  };
  if ("serviceWorker" in navigator) {
    start().catch((error) =>
      console.error("Failed to start the service worker:", error),
    );
  }
  return () => controller.abort();
}

/**
 * Replaces the running version with a new one and reloads the page.
 *
 * - reloads the page at once if another tab has already started the new version
 * - otherwise starts it and waits until it controls the page
 */
export function activate(worker: ServiceWorker): void {
  if (worker.state !== "installed") {
    window.location.reload();
    return;
  }
  navigator.serviceWorker.addEventListener(
    "controllerchange",
    () => window.location.reload(),
    { once: true },
  );
  worker.postMessage(ACTIVATE_MESSAGE);
}
