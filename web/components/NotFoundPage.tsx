/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { LOCALES, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Page for an address that does not exist, in one language. */
export function NotFoundPage({ locale }: { locale: Locale }) {
  const { title, text, home } = messages[locale].missing;
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col px-gutter py-6">
      <SiteHeader locale={locale} paths={LOCALES} />
      <main className="flex max-w-text flex-1 flex-col items-start justify-center gap-4 py-16">
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        <p className="text-xl">{text}</p>
        <Link
          href={LOCALES[locale]}
          className="ui-button ui-button-secondary ui-page-size mt-4"
        >
          {home}
        </Link>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
