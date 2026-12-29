/**
 * Statistics of the visits and downloads in our own Umami, without cookies.
 *
 * @see https://docs.umami.is/docs/tracker-configuration
 * @see https://docs.umami.is/docs/tracker-functions
 * @see https://github.com/umami-software/umami/blob/v3.5.1/src/tracker/index.ts
 * @see https://github.com/plausible/analytics/blob/master/tracker/src/custom-events.js
 */

/** Identifier of this site in Umami. */
const WEBSITE_ID = "fd4d1437-d04b-4668-a527-cb5ecc0d003e";

/** Address of the only site whose visits are counted. */
const WEBSITE_HOST = "kolas.plotno.by";

/** Path of the tracker, which the site passes to Umami together with its requests. */
const TRACKER_PATH = "/stats/script.js";

/** Files and pages of the latest releases on GitHub, with the name of the product. */
const DOWNLOAD =
  /^https:\/\/github\.com\/[\w-]+\/([\w-]+?)(?:-desktop)?\/releases\/(?:latest|download\/v([\d.]+))(?:\/|$)/;

/** Parts of the paths after which the names of teams, notes and pictures begin. */
const PRIVATE_PARTS = ["app", "mobile", "view"];

/** Data of a visit or of an event that the tracker is about to send. */
interface Payload {
  name?: string;
  url: string;
  title: string;
  referrer: string;
}

declare global {
  interface Window {
    umami?: {
      track: (name: string, data: Record<string, string>) => Promise<void>;
    };
    umamiConfig?: {
      websiteId: string;
      domains: string;
      beforeSend: (type: string, payload: Payload) => Payload | null;
    };
  }
}

/** Address of the last counted page. */
let lastPage = "";

/** Returns the address of a page of this site without its private part, and whether it had one. */
function hidePrivatePart(address: string) {
  const { origin, pathname, searchParams } = new URL(address, location.origin);
  const parts = pathname.split("/");
  const end = parts
    .slice(0, 3)
    .findIndex((part) => PRIVATE_PARTS.includes(part));
  const url = new URL(
    end < 0 ? pathname : parts.slice(0, end + 1).join("/"),
    origin,
  );
  for (const [name, value] of searchParams) {
    if (name.startsWith("utm_")) {
      url.searchParams.append(name, value);
    }
  }
  return { address: url.href, isPrivate: end >= 0 };
}

/**
 * Prepares the data before the tracker sends it.
 *
 * - removes the private parts of the addresses and the titles of the private pages
 * - skips a page view if only the private part of the address has changed
 */
function cleanPayload(_type: string, payload: Payload): Payload | null {
  const { address, isPrivate } = hidePrivatePart(payload.url);
  if (!payload.name) {
    if (address === lastPage) {
      return null;
    }
    lastPage = address;
  }
  return {
    ...payload,
    url: address,
    title: isPrivate ? WEBSITE_HOST : payload.title,
    // The tracker keeps only the path of a previous page of this site.
    referrer: payload.referrer.startsWith("/")
      ? hidePrivatePart(payload.referrer).address
      : payload.referrer,
  };
}

/** Counts a download if the address leads to a release. */
export function trackDownload(address: string): void {
  const [, product, version = "latest"] = DOWNLOAD.exec(address) ?? [];
  if (product) {
    void window.umami?.track("app_download", { product, version });
  }
}

/** Notices a press of a download link with the main or the middle button of the mouse. */
function handleClick({ button, target }: MouseEvent): void {
  const link = target instanceof Element && target.closest("a");
  if (link && button < 2) {
    trackDownload(link.href);
  }
}

/** Loads the tracker, which counts the views of the pages by itself. */
export function startAnalytics(): void {
  if (window.umamiConfig) {
    return;
  }
  window.umamiConfig = {
    websiteId: WEBSITE_ID,
    domains: WEBSITE_HOST,
    beforeSend: cleanPayload,
  };
  const script = document.createElement("script");
  script.async = true;
  script.src = TRACKER_PATH;
  document.head.append(script);
  document.addEventListener("click", handleClick);
  document.addEventListener("auxclick", handleClick);
}
