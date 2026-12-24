/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 * @see https://github.com/tailwindlabs/tailwindcss-typography
 */
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { isLegalName, LEGAL, legalPath } from "@/lib/legal";
import { pagePaths, type Locale } from "@/lib/locales";

/** Properties of the page of a legal document. */
interface LegalPageProps {
  locale: Locale;
  name: string;
}

/**
 * Page of a legal document in one language.
 *
 * - shows the "not found" page if there is no such document
 * - shows the title and the text between the header and the footer
 */
export function LegalPage({ locale, name }: LegalPageProps) {
  if (!isLegalName(name)) {
    notFound();
  }
  const { title, Text } = LEGAL[name][locale];
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-page flex-col gap-6 px-gutter py-6">
      <SiteHeader locale={locale} paths={pagePaths(legalPath(name))} />
      <main className="prose w-full max-w-text flex-1 py-6 text-lg prose-neutral">
        <h1>{title}</h1>
        <Text />
      </main>
      <Footer locale={locale} />
    </div>
  );
}
