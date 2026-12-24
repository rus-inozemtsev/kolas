import { AccountMenu } from "@/components/AccountMenu";
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { accountUrl, authPageUrl } from "@/lib/env";
import { DOCS_URLS, LOCALES, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { getSession } from "@/lib/session";
import { TEXT_BUTTON } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Addresses of the page in each language. */
  paths: Record<Locale, string>;
}

/**
 * Header of the pages of the website.
 *
 * - shows the name of the product
 * - shows the account menu to a signed-in visitor
 * - shows the documentation, the languages and the sign-in to the others
 */
export async function SiteHeader({ locale, paths }: SiteHeaderProps) {
  const texts = messages[locale];
  const session = await getSession();
  return (
    <header className="flex h-10 items-center gap-3 sm:gap-6">
      <span className="mr-auto">
        <Brand locale={locale} />
      </span>
      {session ? (
        <AccountMenu
          locale={locale}
          account={session.account}
          accountUrl={accountUrl(locale)}
          paths={paths}
        />
      ) : (
        <>
          <a
            href={DOCS_URLS[locale]}
            className={`hidden sm:inline ${TEXT_BUTTON}`}
          >
            {texts.docs}
          </a>
          <LanguageSwitcher
            current={locale}
            label={texts.languages}
            paths={paths}
          />
          <a
            href={authPageUrl(locale, "/sign-in", LOCALES[locale])}
            className={TEXT_BUTTON}
          >
            {texts.signIn}
          </a>
        </>
      )}
    </header>
  );
}
