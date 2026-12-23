/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
 * @see https://react.dev/reference/react/useEffect
 */
"use client";

import { useEffect, useRef } from "react";
import type { Messages } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";
import type { Account } from "@/lib/types";

/** Styles of a menu item. */
const ITEM =
  "block w-full rounded-lg px-3 py-1.5 text-left outline-none hover:bg-hover focus-visible:bg-hover";

/** Properties of the account menu. */
interface AccountMenuProps {
  account: Account;
  accountUrl: string;
  texts: Messages["app"];
  onSignOut: () => void;
}

/** Name of the signed-in user that opens a menu with the account page and the sign-out. */
export function AccountMenu({
  account,
  accountUrl,
  texts,
  onSignOut,
}: AccountMenuProps) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (event: Event) => {
      const isInside =
        event.type === "pointerdown" &&
        ref.current?.contains(event.target as Node);
      const isOtherKey =
        event instanceof KeyboardEvent && event.key !== "Escape";
      if (ref.current && !isInside && !isOtherKey) {
        ref.current.open = false;
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <details ref={ref} className="relative">
      <summary
        className={`max-w-48 cursor-pointer list-none truncate [&::-webkit-details-marker]:hidden ${TEXT_BUTTON}`}
      >
        {account.name?.trim() || account.email || texts.account}
      </summary>
      <div className="absolute right-0 z-10 mt-2 min-w-40 rounded-xl border border-line bg-background p-1.5 shadow-lg">
        <a href={accountUrl} className={ITEM}>
          {texts.account}
        </a>
        <button type="button" onClick={onSignOut} className={ITEM}>
          {texts.signOut}
        </button>
      </div>
    </details>
  );
}
