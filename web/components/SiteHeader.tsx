/**
 * @see https://tailwindcss.com/docs/order
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { DOCS_URLS, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { APP_PATH, LANGUAGE_PARAM } from "@/lib/paths";
import { TOUCH_AREA } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Addresses of the page in each language. */
  paths: Record<Locale, string>;
  /** Whether the button is the main one of the page on a small screen. */
  isMain?: boolean;
}

/**
 * Header of the pages of the website.
 *
 * - shows the name, the documentation, the languages and the button of the working part in one row
 * - moves the documentation and the languages to the second row on a small screen
 */
export function SiteHeader({ locale, paths, isMain }: SiteHeaderProps) {
  const texts = messages[locale];
  const appUrl = `${APP_PATH}?${LANGUAGE_PARAM}=${locale}`;
  return (
    <header className="flex flex-wrap items-center justify-between gap-y-4 md:h-10 md:flex-nowrap">
      <Brand locale={locale} />
      <a
        href={appUrl}
        className={`ui-button ui-page-size md:hidden ${isMain ? "ui-button-brand" : "ui-button-secondary"}`}
      >
        {texts.open}
      </a>
      <div className="flex w-full items-center justify-between md:ml-8 md:w-auto md:flex-1">
        <a
          href={DOCS_URLS[locale]}
          className={`text-base underline-offset-4 hover:underline ${TOUCH_AREA}`}
        >
          {texts.docs.toLowerCase()}
        </a>
        <LanguageSwitcher
          current={locale}
          label={texts.languages}
          paths={paths}
        />
      </div>
      <a
        href={appUrl}
        className="ui-button ui-button-secondary ui-page-size ml-6 hidden md:inline-flex"
      >
        {texts.openInBrowser}
      </a>
    </header>
  );
}
