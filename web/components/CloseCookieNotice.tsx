/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
"use client";

import { COOKIE_NOTICE_CLOSED, COOKIE_NOTICE_KEY } from "@/lib/visitor";

/**
 * Hides the cookie notice.
 *
 * - marks the notice as closed on the document
 * - saves the mark in the local storage
 */
function closeNotice(): void {
  document.documentElement.dataset.cookieNotice = COOKIE_NOTICE_CLOSED;
  localStorage.setItem(COOKIE_NOTICE_KEY, COOKIE_NOTICE_CLOSED);
}

/** Button that closes the cookie notice. */
export function CloseCookieNotice({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={closeNotice}
      className="ui-button ui-button-secondary ui-page-size"
    >
      {label}
    </button>
  );
}
