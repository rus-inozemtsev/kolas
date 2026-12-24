/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 */
"use client";

import { useApp } from "@/components/AppContext";
import { Avatar } from "@/components/Avatar";
import { InstallButton } from "@/components/InstallButton";
import { Key } from "@/components/Key";
import { PreferenceChoice } from "@/components/PreferenceChoice";
import { SignOut } from "@/components/SignOut";
import { DOWNLOAD_URL } from "@/lib/download";
import { DOCS_URLS, LOCALES } from "@/lib/locales";
import { ACCOUNT_PATH, DESKTOP_PATHS } from "@/lib/paths";
import { UI_ITEM } from "@/lib/ui";

/** Identifier of the menu. */
const MENU_ID = "account";

/** Avatar of the user that opens a menu with the account, the Mac app, the documentation, the language, the colors and the sign-out. */
export function AccountMenu() {
  const { locale, texts, account } = useApp();
  const name = account.name?.trim() || account.email || texts.account;
  return (
    <>
      <button
        type="button"
        popoverTarget={MENU_ID}
        aria-label={`${texts.account}: ${name}`}
        className="flex shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-field focus-visible:ring-offset-2 focus-visible:ring-offset-background pointer-coarse:size-touch pointer-coarse:items-center pointer-coarse:justify-center"
      >
        <Avatar name={name} isMe isLarge />
      </button>
      <div
        id={MENU_ID}
        popover="auto"
        className="fixed top-14 right-3 desktop:top-23 left-auto m-0 w-64 rounded-panel border border-line bg-surface p-1.5 text-sm text-foreground shadow-xl"
      >
        <p className="truncate px-2 pt-1 pb-2 text-xs text-muted">
          {account.email ?? name}
        </p>
        <a href={ACCOUNT_PATH} className={UI_ITEM}>
          {texts.account}
        </a>
        <a
          href={DESKTOP_PATHS.settings}
          className={`not-desktop:hidden ${UI_ITEM}`}
        >
          <span className="mr-auto">{texts.appSettings}</span>
          <Key>⌘,</Key>
        </a>
        <a href={DOWNLOAD_URL} className={`desktop:hidden ${UI_ITEM}`}>
          {texts.download}
        </a>
        <InstallButton
          label={texts.install}
          closeLabel={texts.close}
          steps={{ phone: texts.installPhone, mac: texts.installMac }}
        />
        <a href={DOCS_URLS[locale]} className={UI_ITEM}>
          {texts.docs}
        </a>
        <a href={LOCALES[locale]} className={UI_ITEM}>
          {texts.about}
        </a>
        <PreferenceChoice />
        <div className="my-1.5 border-t border-line" />
        <SignOut />
      </div>
    </>
  );
}
