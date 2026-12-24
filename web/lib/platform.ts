/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 */

/** Tells whether the page is open in the Mac app, which marks the document. */
export function isDesktop(): boolean {
  return "desktop" in document.documentElement.dataset;
}

/** Returns the public address of a path. The Mac app names the website in the document. */
export function siteUrl(path: string): string {
  const { site } = document.documentElement.dataset;
  return new URL(path, site || window.location.origin).href;
}
