/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 */
import { ACCOUNT_ID } from "@/components/AccountButton";
import { useApp } from "@/components/AppContext";
import { InstallButton } from "@/components/InstallButton";
import { Key } from "@/components/Key";
import { LanguageChoice } from "@/components/LanguageChoice";
import { openSettings, SettingsDialog } from "@/components/SettingsDialog";
import { KEYS_ID } from "@/components/KeysWindow";
import { SignOut } from "@/components/SignOut";
import { SignOutDialog } from "@/components/SignOutDialog";
import { DOWNLOAD_URL } from "@/lib/download";
import { DOCS_URLS, LOCALES } from "@/lib/locales";
import { ACCOUNT_PATH } from "@/lib/paths";

/** Place of the menu under the header of a narrow screen of the website. */
const ON_PHONE =
  "phone:top-[calc(env(safe-area-inset-top)+--spacing(14))] phone:right-[calc(env(safe-area-inset-right)+--spacing(3))]";

/** Place and size of the menu that opens above the sidebar. */
const IN_SIDEBAR = `phone:w-72 wide:bottom-[calc(env(safe-area-inset-bottom)+--spacing(15))] wide:left-[calc(env(safe-area-inset-left)+--spacing(2))] wide:w-56 wide:compact:bottom-[calc(env(safe-area-inset-bottom)+--spacing(3))] wide:compact:left-[calc(env(safe-area-inset-left)+--spacing(12))] wide:compact:pointer-coarse:left-[calc(env(safe-area-inset-left)+--spacing(13.5))] max-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-var(--spacing)*18)] ${ON_PHONE}`;

/** Place and size of the menu on the screens without the sidebar. */
const IN_HEADER = `w-72 wide:top-16 wide:right-3 wide:lg:right-2 wide:desktop:top-25 max-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-var(--spacing)*27)] ${ON_PHONE}`;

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
        className={`ui-menu fixed inset-auto m-0 overflow-y-auto overscroll-contain ${isInSidebar ? IN_SIDEBAR : IN_HEADER}`}
      >
        <p className="truncate px-3 pt-1 pb-2 text-xs text-muted">
          {account.email ?? account.name}
        </p>
        <a href={ACCOUNT_PATH} className="ui-menu-item">
          {texts.account}
        </a>
        <button
          type="button"
          onClick={() => {
            closeMenu();
            openSettings();
          }}
          className="ui-menu-item"
        >
          <span className="mr-auto">{texts.settings}</span>
          <Key className="not-desktop:hidden">⌘,</Key>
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
      <SignOutDialog />
    </>
  );
}
