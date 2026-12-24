/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
 * @see https://react.dev/reference/react/useEffect
 * @see https://lucide.dev/guide/packages/lucide-react
 */
"use client";

import { ChevronsUpDown } from "lucide-react";
import { useEffect, useRef } from "react";
import { Avatar } from "@/components/Avatar";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { send } from "@/lib/api";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import type { Account, PageLink } from "@/lib/types";
import { UI_ITEM } from "@/lib/ui";

/** Position of the menu for each side on which it opens. */
const SIDES = {
  top: "bottom-full left-0 mb-2 w-full",
  bottom: "top-full right-0 mt-2 w-60",
};

/** Properties of the account menu. */
interface AccountMenuProps {
  locale: Locale;
  account: Account;
  accountUrl: string;
  /** Links to the pages about the product. */
  links: PageLink[];
  side: keyof typeof SIDES;
}

/** Signs the user out and shows the page for visitors. */
async function signOut(): Promise<void> {
  await send("POST", "/api/sign-out").catch(() => undefined);
  window.location.reload();
}

/** Name of the signed-in user that opens a menu with the account page, the languages, the pages about the product and the sign-out. */
export function AccountMenu({
  locale,
  account,
  accountUrl,
  links,
  side,
}: AccountMenuProps) {
  const ref = useRef<HTMLDetailsElement>(null);
  const { app: texts, languages } = messages[locale];
  const name = account.name?.trim() || account.email || texts.account;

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
        className={`cursor-pointer list-none [&::-webkit-details-marker]:hidden ${UI_ITEM}`}
      >
        <Avatar id={account.id} name={name} />
        <span className="min-w-0 flex-1 truncate font-[450]">{name}</span>
        <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted" />
      </summary>
      <div
        className={`absolute z-20 rounded-xl border border-line bg-white p-1.5 shadow-lg ${SIDES[side]}`}
      >
        {account.email && account.email !== name && (
          <p className="truncate px-2 pt-1 pb-2 text-[0.8125rem] text-muted">
            {account.email}
          </p>
        )}
        <a href={accountUrl} className={UI_ITEM}>
          {texts.account}
        </a>
        <div className="flex items-center justify-between gap-3 px-2 py-1.5">
          <span>{languages}</span>
          <LanguageSwitcher current={locale} label={languages} />
        </div>
        <div className="my-1.5 border-t border-line/70" />
        {links.map(({ title, href }) => (
          <a key={href} href={href} className={UI_ITEM}>
            {title}
          </a>
        ))}
        <div className="my-1.5 border-t border-line/70" />
        <button type="button" onClick={signOut} className={UI_ITEM}>
          {texts.signOut}
        </button>
      </div>
    </details>
  );
}
