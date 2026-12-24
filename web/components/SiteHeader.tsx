import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { DOCS_URLS, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { APP_PATH } from "@/lib/paths";
import { TEXT_BUTTON } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Addresses of the page in each language. */
  paths: Record<Locale, string>;
}

/** Header of the pages of the website: the name of the product, the documentation, the languages and the working part. */
export function SiteHeader({ locale, paths }: SiteHeaderProps) {
  const texts = messages[locale];
  return (
    <header className="flex h-10 items-center gap-3 sm:gap-6">
      <span className="mr-auto">
        <Brand locale={locale} />
      </span>
      <a href={DOCS_URLS[locale]} className={`hidden sm:inline ${TEXT_BUTTON}`}>
        {texts.docs.toLowerCase()}
      </a>
      <LanguageSwitcher
        current={locale}
        label={texts.languages}
        paths={paths}
      />
      <a
        href={`${APP_PATH}?lang=${locale}`}
        className={`signed-in:hidden ${TEXT_BUTTON}`}
      >
        {texts.signIn.toLowerCase()}
      </a>
    </header>
  );
}
