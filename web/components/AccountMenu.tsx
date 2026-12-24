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
import { DOWNLOAD_URL } from "@/lib/download";
import { ABOUT_PATH, DOCS_URLS, pagePaths, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import type { Account } from "@/lib/types";
import { UI_ITEM } from "@/lib/ui";

/** Properties of the account menu. */
interface AccountMenuProps {
  locale: Locale;
  account: Account;
  accountUrl: string;
  /** Addresses of the page in each language. The home page by default. */
  paths?: Record<Locale, string>;
}

/** Signs the user out and shows the page for visitors. */
async function signOut(): Promise<void> {
  await send("POST", "/api/sign-out").catch(() => undefined);
  window.location.reload();
}

/** Name of the signed-in user that opens a menu with the account page, the Mac app, the documentation, the page about the product, the languages and the sign-out. */
export function AccountMenu({
  locale,
  account,
  accountUrl,
  paths,
}: AccountMenuProps) {
  const ref = useRef<HTMLDetailsElement>(null);
  const { app: texts, about, docs, download, languages } = messages[locale];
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
        <Avatar name={name} isMe />
        <span className="max-w-40 min-w-0 truncate max-2xl:sr-only">
          {name}
        </span>
        <ChevronsUpDown
          aria-hidden
          className="size-4 shrink-0 text-muted max-sm:hidden"
        />
      </summary>
      <div className="absolute top-full right-0 z-20 mt-2 w-60 rounded-panel border border-line bg-surface p-1.5 text-sm shadow-lg">
        {account.email && account.email !== name && (
          <p className="truncate px-2 pt-1 pb-2 text-xs text-muted">
            {account.email}
          </p>
        )}
        <a href={accountUrl} className={UI_ITEM}>
          {texts.account}
        </a>
        <a href={DOWNLOAD_URL} className={UI_ITEM}>
          {download}
        </a>
        <a href={DOCS_URLS[locale]} className={UI_ITEM}>
          {docs}
        </a>
        <a href={pagePaths(ABOUT_PATH)[locale]} className={UI_ITEM}>
          {about}
        </a>
        <div className="flex items-center justify-between gap-3 px-2 py-1.5">
          <span>{languages}</span>
          <LanguageSwitcher current={locale} label={languages} paths={paths} />
        </div>
        <div className="my-1.5 border-t border-line/70" />
        <button type="button" onClick={signOut} className={UI_ITEM}>
          {texts.signOut}
        </button>
      </div>
    </details>
  );
}
