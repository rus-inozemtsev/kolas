/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 */
"use client";

import { ACCOUNT_ID } from "@/components/AccountButton";
import { useApp } from "@/components/AppContext";
import { InstallButton } from "@/components/InstallButton";
import { Key } from "@/components/Key";
import { LanguageChoice } from "@/components/LanguageChoice";
import { openSettings, SettingsDialog } from "@/components/SettingsDialog";
import { KEYS_ID } from "@/components/Sidebar";
import { SignOut } from "@/components/SignOut";
import { DOWNLOAD_URL } from "@/lib/download";
import { DOCS_URLS, LOCALES } from "@/lib/locales";
import { ACCOUNT_PATH } from "@/lib/paths";

/** Properties of the menu. */
interface AccountMenuProps {
  /** Tells whether the button of the menu is at the bottom of the sidebar on a wide screen. */
  isInSidebar?: boolean;
}

/** Closes the menu, so that the focus returns to its button before a window opens. */
function closeMenu(): void {
  document.getElementById(ACCOUNT_ID)?.hidePopover();
}

/** Menu with the account, the settings, the keys, the documentation, the Mac app, the language and the sign-out. */
export function AccountMenu({ isInSidebar = false }: AccountMenuProps) {
  const { locale, texts, account } = useApp();
  return (
    <>
      <div
        id={ACCOUNT_ID}
        popover="auto"
        aria-label={texts.account}
        className={`ui-menu fixed top-14 right-3 left-auto m-0 desktop:top-25 ${isInSidebar ? "w-72 md:top-auto! md:right-auto md:bottom-15.5 md:left-2 md:w-60" : "w-72 md:top-16"}`}
      >
        <p className="truncate px-3 pt-1 pb-2 text-xs text-muted">
          {account.email ?? account.name}
        </p>
        <a href={ACCOUNT_PATH} className="ui-menu-item">
          {texts.account}
        </a>
        <button
          type="button"
          data-key="⌘Comma"
          onClick={() => {
            closeMenu();
            openSettings();
          }}
          className="ui-menu-item"
        >
          <span className="mr-auto">{texts.settings}</span>
          <Key>⌘,</Key>
        </button>
        {isInSidebar && (
          <button
            type="button"
            popoverTarget={KEYS_ID}
            data-key="⇧Slash ⌘Slash"
            onClick={closeMenu}
            className="ui-menu-item pointer-coarse:hidden"
          >
            <span className="mr-auto">{texts.keys}</span>
            <Key>?</Key>
          </button>
        )}
        <a href={DOCS_URLS[locale]} className="ui-menu-item">
          {texts.docs}
        </a>
        <div className="my-1.5 border-t border-line" />
        <a href={DOWNLOAD_URL} className="ui-menu-item desktop:hidden">
          {texts.download}
        </a>
        <InstallButton
          label={texts.install}
          closeLabel={texts.close}
          steps={{ phone: texts.installPhone, mac: texts.installMac }}
        />
        <a href={LOCALES[locale]} className="ui-menu-item">
          {texts.about}
        </a>
        <LanguageChoice />
        <div className="my-1.5 border-t border-line" />
        <SignOut className="ui-menu-item" />
      </div>
      <SettingsDialog />
    </>
  );
}
