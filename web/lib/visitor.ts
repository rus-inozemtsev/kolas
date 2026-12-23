/**
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 */

/** Key of the local storage record about the closed cookie notice. */
export const COOKIE_NOTICE_KEY = "cookie-notice";

/** Value that marks the cookie notice as closed. */
export const COOKIE_NOTICE_CLOSED = "closed";

/** Inline script that marks the document if the cookie notice was closed earlier. */
export const VISITOR_SCRIPT = `(() => {
  try {
    const notice = localStorage.getItem("${COOKIE_NOTICE_KEY}");
    if (notice) {
      document.documentElement.dataset.cookieNotice = notice;
    }
  } catch {}
})()`;
