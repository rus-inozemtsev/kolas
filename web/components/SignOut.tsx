/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
"use client";

import { send } from "@/lib/api";
import { UI_ITEM } from "@/lib/ui";
import { SIGNED_IN_KEY } from "@/lib/visitor";

/** Button that ends the session, removes the mark of the sign-in and opens the home page. */
export function SignOut({ label, path }: { label: string; path: string }) {
  const signOut = async () => {
    await send("POST", "/api/sign-out").catch(() => undefined);
    localStorage.removeItem(SIGNED_IN_KEY);
    window.location.assign(path);
  };
  return (
    <button type="button" onClick={signOut} className={UI_ITEM}>
      {label}
    </button>
  );
}
