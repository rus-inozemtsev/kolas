/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Cache
 * @see https://developer.mozilla.org/en-US/docs/Web/API/FetchEvent/respondWith
 */

/** Identifier of the release, replaced when the file is served. */
const VERSION = "__VERSION__";

/** Prefix of the caches that belong to this service worker. */
const CACHE_PREFIX = "shell-";

/** Name of the cache of this release. */
const CACHE = `${CACHE_PREFIX}${VERSION}`;

/** Address of the working part. */
const ROOT = "/app";

/** Languages of the shells, the first one is the default. */
const LANGUAGES = ["en", "be", "ru"];

/** Name of the cache where the page keeps the language of the person. */
const SETTINGS = "settings";

/** Address of the language inside the cache of settings. */
const LANGUAGE_KEY = "/app/language";

/** Time to wait for the server before the cached shell opens, in milliseconds. */
const NAVIGATION_TIMEOUT = 4000;

/** Statuses of a proxy that cannot reach the server. */
const UNAVAILABLE = [502, 503, 504];

/** Addresses of build files inside the HTML of a page. */
const ASSET_PATTERN = /\/_next\/static\/[^"'\\\s)<>]+/g;

/** Checks that a path belongs to the working part. */
const isWorkingPart = (path) => path === ROOT || path.startsWith(`${ROOT}/`);

/** Returns the address of the page without user data in the given language. */
const shellAddress = (language) => `${ROOT}/offline/${language}`;

/**
 * Finds the cached shell in the language of the person.
 *
 * - reads the language that the page stored
 * - falls back to the default language
 */
async function findShell() {
  const settings = await caches.open(SETTINGS);
  const stored = await settings.match(LANGUAGE_KEY);
  const language = stored ? await stored.text() : LANGUAGES[0];
  const cache = await caches.open(CACHE);
  return (
    (await cache.match(shellAddress(language))) ??
    cache.match(shellAddress(LANGUAGES[0]))
  );
}

/**
 * Stores one shell and the build files that it uses.
 *
 * - requests the shell without cookies
 * - rejects an error and a redirect
 * - finds the build files in the HTML
 * - stores the files and the shell
 */
async function storeShell(cache, address) {
  const response = await fetch(address, {
    cache: "no-store",
    credentials: "omit",
  });
  if (!response.ok || response.redirected) {
    throw new Error(`The shell ${address} is not available`);
  }
  const html = await response.clone().text();
  await cache.addAll([...new Set(html.match(ASSET_PATTERN) ?? [])]);
  await cache.put(address, response);
}

/**
 * Answers a navigation to the working part.
 *
 * - requests the page from the server
 * - opens the cached shell on a network failure, a timeout or an unavailable server
 * - returns the late answer of the server when there is no shell
 */
async function openPage(request) {
  const network = fetch(request);
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(reject, NAVIGATION_TIMEOUT);
  });
  try {
    const response = await Promise.race([network, timeout]);
    if (!UNAVAILABLE.includes(response.status)) {
      return response;
    }
  } catch {
    // The cached shell opens below.
  } finally {
    clearTimeout(timer);
  }
  const shell = await findShell();
  if (shell) {
    network.catch(() => {});
  }
  return shell ?? network;
}

/**
 * Answers a request for a build file.
 *
 * - returns the cached copy
 * - otherwise requests the file and stores a successful answer
 * - works without the cache if it is not available
 */
async function openAsset(request) {
  const cached = await caches
    .open(CACHE)
    .then((cache) => cache.match(request))
    .catch((error) => console.error("Failed to read the file:", error));
  if (cached) {
    return cached;
  }
  const response = await fetch(request);
  if (response.ok) {
    const copy = response.clone();
    await caches
      .open(CACHE)
      .then((cache) => cache.put(request, copy))
      .catch((error) => console.error("Failed to store the file:", error));
  }
  return response;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.all(
          LANGUAGES.map((language) =>
            storeShell(cache, shellAddress(language)),
          ),
        ),
      ),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "activate") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(openAsset(request));
    return;
  }
  if (request.mode === "navigate" && isWorkingPart(url.pathname)) {
    event.respondWith(openPage(request));
  }
});
