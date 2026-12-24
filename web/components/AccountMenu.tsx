/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 * @see https://nextjs.org/docs/app/guides/forms
 */
import { Avatar } from "@/components/Avatar";
import { InstallButton } from "@/components/InstallButton";
import { Key } from "@/components/Key";
import { SignOut } from "@/components/SignOut";
import { setLanguage, setTheme } from "@/lib/actions";
import { DOWNLOAD_URL } from "@/lib/download";
import { accountUrl } from "@/lib/env";
import { DOCS_URLS, LOCALES, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { DESKTOP_PATHS } from "@/lib/paths";
import { getTheme, THEMES } from "@/lib/preferences";
import type { Account } from "@/lib/types";
import { UI_ITEM } from "@/lib/ui";

/** Identifier of the menu. */
const MENU_ID = "account";

/** Styles of a button that chooses a setting. */
const CHOICE =
  "border-b border-transparent text-muted outline-none hover:text-foreground focus-visible:border-foreground aria-pressed:border-foreground aria-pressed:text-foreground pointer-coarse:py-2";

/** Properties of the account menu. */
interface AccountMenuProps {
  locale: Locale;
  account: Account;
}

/** Avatar of the user that opens a menu with the account, the Mac app, the documentation, the language, the colors and the sign-out. */
export async function AccountMenu({ locale, account }: AccountMenuProps) {
  const { app: texts, about, docs, download, languages } = messages[locale];
  const theme = await getTheme();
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
        <a href={accountUrl(locale)} className={UI_ITEM}>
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
          {download}
        </a>
        <InstallButton
          label={texts.install}
          closeLabel={texts.close}
          steps={{ phone: texts.installPhone, mac: texts.installMac }}
        />
        <a href={DOCS_URLS[locale]} className={UI_ITEM}>
          {docs}
        </a>
        <a href={LOCALES[locale]} className={UI_ITEM}>
          {about}
        </a>
        <form
          action={setLanguage}
          className="flex items-center gap-3 px-2 py-1.5"
        >
          <span className="mr-auto">{languages}</span>
          {Object.keys(LOCALES).map((language) => (
            <button
              key={language}
              name="language"
              value={language}
              lang={language}
              aria-pressed={language === locale}
              className={CHOICE}
            >
              {language}
            </button>
          ))}
        </form>
        <form
          action={setTheme}
          className="flex flex-wrap items-center gap-x-3 px-2 py-1.5"
        >
          <span className="mr-auto">{texts.theme}</span>
          {THEMES.map((value) => (
            <button
              key={value}
              name="theme"
              value={value}
              aria-pressed={value === theme}
              className={CHOICE}
            >
              {texts.themes[value]}
            </button>
          ))}
        </form>
        <div className="my-1.5 border-t border-line" />
        <SignOut label={texts.signOut} path={LOCALES[locale]} />
      </div>
    </>
  );
}
