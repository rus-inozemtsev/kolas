/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { LOCALES, type Locale } from "@/lib/locales";
import { TOUCH_AREA } from "@/lib/styles";

/** Links to the page in each language. */
export function LanguageSwitcher({
  current,
  label,
  paths = LOCALES,
}: {
  current: Locale;
  label: string;
  /** Addresses of the page in each language. The home page by default. */
  paths?: Record<Locale, string>;
}) {
  return (
    <nav aria-label={label} className="flex gap-3 text-base">
      {Object.entries(paths).map(([locale, path]) => (
        <Link
          key={locale}
          href={path}
          hrefLang={locale}
          aria-current={locale === current ? "page" : undefined}
          className={`border-b border-transparent text-muted hover:text-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground ${TOUCH_AREA}`}
        >
          {locale}
        </Link>
      ))}
    </nav>
  );
}
