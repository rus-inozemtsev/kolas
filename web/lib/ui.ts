/** Position of a message at the bottom of the window, above the bar of a narrow screen, or at the top while the cookie notice takes the bottom. */
export const NOTICE_PLACE =
  "fixed inset-x-4 bottom-[calc(var(--bottom-bar,0px)+1rem)] mx-auto max-sm:not-cookie-notice-closed:top-[calc(7rem+env(safe-area-inset-top))] max-sm:not-cookie-notice-closed:bottom-auto";
