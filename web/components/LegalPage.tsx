/**
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 * @see https://github.com/tailwindlabs/tailwindcss-typography
 */
import { notFound } from "next/navigation";
import { Brand } from "@/components/Brand";
import { Footer } from "@/components/Footer";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { isLegalName, LEGAL, legalPath } from "@/lib/legal";
import { pagePaths, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";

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
    <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col gap-6 px-6 py-6">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Brand locale={locale} />
        <LanguageSwitcher
          current={locale}
          label={messages[locale].languages}
          paths={pagePaths(legalPath(name))}
        />
      </header>
      <main className="prose w-full max-w-3xl flex-1 self-center py-6 text-lg prose-neutral prose-headings:font-heading">
        <h1>{title}</h1>
        <Text />
      </main>
      <Footer locale={locale} />
    </div>
  );
}
