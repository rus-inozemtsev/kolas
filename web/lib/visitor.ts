/**
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
 */

/** Key of the local storage record about the closed cookie notice. */
export const COOKIE_NOTICE_KEY = "cookie-notice";

/** Value that marks the cookie notice as closed. */
export const COOKIE_NOTICE_CLOSED = "closed";

/** Key of the local storage record about the sign-in. The working part writes it. */
export const SIGNED_IN_KEY = "signed-in";

/** Inline script that marks the document if the cookie notice was closed or the visitor signed in earlier. */
export const VISITOR_SCRIPT = `(() => {
  try {
    const { dataset } = document.documentElement;
    const notice = localStorage.getItem("${COOKIE_NOTICE_KEY}");
    if (notice) {
      dataset.cookieNotice = notice;
    }
    if (localStorage.getItem("${SIGNED_IN_KEY}")) {
      dataset.signedIn = "";
    }
  } catch {}
})();`;

/**
 * Inline script of the working part.
 *
 * - keeps the mark of the sign-in
 * - applies the colors that the user chose, or the colors of the system
 * - follows the changes of the choice and of the system
 */
export const APP_SCRIPT = `(() => {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const apply = () => {
    const choice = root.dataset.colors;
    const isDark = choice === "dark" || (choice === "system" && system.matches);
    root.dataset.theme = isDark ? "app-dark" : "app-light";
  };
  apply();
  system.addEventListener("change", apply);
  new MutationObserver(apply).observe(root, { attributeFilter: ["data-colors"] });
  try {
    localStorage.setItem("${SIGNED_IN_KEY}", "1");
  } catch {}
})();`;
