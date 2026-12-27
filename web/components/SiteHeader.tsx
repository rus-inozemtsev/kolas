/**
 * @see https://tailwindcss.com/docs/order
 * @see https://tailwindcss.com/docs/responsive-design
 */
import { Brand } from "@/components/Brand";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { DOCS_URLS, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { TOUCH_AREA } from "@/lib/styles";

/** Properties of the header. */
interface SiteHeaderProps {
  locale: Locale;
  /** Addresses of the page in each language. */
  paths: Record<Locale, string>;
}

/**
 * Header of the pages of the website.
 *
 * - shows the name, the documentation and the languages in one row
 * - moves the documentation to the second row on a small screen
 */
export function SiteHeader({ locale, paths }: SiteHeaderProps) {
  const texts = messages[locale];
  return (
    <header className="grid grid-cols-[1fr_auto] items-center gap-y-4 md:flex">
      <span className="inline-flex h-10 items-center pointer-coarse:h-touch">
        <Brand locale={locale} />
      </span>
      <a
        href={DOCS_URLS[locale]}
        className={`justify-self-start text-base underline-offset-4 hover:underline max-md:order-last md:mr-auto md:ml-8 ${TOUCH_AREA}`}
      >
        {texts.docs.toLowerCase()}
      </a>
      <LanguageSwitcher
        current={locale}
        label={texts.languages}
        paths={paths}
      />
    </header>
  );
}
