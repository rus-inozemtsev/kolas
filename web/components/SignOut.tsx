/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
"use client";

import { send } from "@/lib/api";
import { DESKTOP_PATHS } from "@/lib/paths";
import { UI_ITEM } from "@/lib/ui";
import { SIGNED_IN_KEY } from "@/lib/visitor";

/**
 * Button that signs the user out.
 *
 * - removes the mark of the sign-in
 * - leaves the rest to the Mac app if the page is open in it
 * - otherwise ends the session and opens the home page
 */
export function SignOut({ label, path }: { label: string; path: string }) {
  const signOut = async () => {
    localStorage.removeItem(SIGNED_IN_KEY);
    if ("desktop" in document.documentElement.dataset) {
      window.location.assign(DESKTOP_PATHS.signOut);
      return;
    }
    await send("POST", "/api/sign-out").catch(() => undefined);
    window.location.assign(path);
  };
  return (
    <button type="button" onClick={signOut} className={UI_ITEM}>
      {label}
    </button>
  );
}
