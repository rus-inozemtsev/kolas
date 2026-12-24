/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 * @see https://nextjs.org/docs/app/api-reference/functions/connection
 */
import Link from "next/link";
import { connection } from "next/server";
import { DOWNLOAD_URL } from "@/lib/download";
import { LEGAL, legalPath, type LegalName } from "@/lib/legal";
import { ABOUT_PATH, pagePaths, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { GITHUB_URL, START_YEAR } from "@/lib/site";

/** Styles of a footer link. */
const LINK =
  "border-b border-foreground/25 hover:border-foreground hover:text-foreground";

/**
 * Footer of the website in one language.
 *
 * - shows the title of the product with a link to the page about it
 * - shows links to the Mac app, to the legal documents and to the GitHub account
 * - shows the years of the product
 */
export async function Footer({ locale }: { locale: Locale }) {
  await connection();
  const year = new Date().getFullYear();
  return (
    <footer className="flex flex-col gap-4 text-base text-muted lg:flex-row lg:items-baseline lg:gap-5">
      <p>
        <Link href={pagePaths(ABOUT_PATH)[locale]} className={LINK}>
          {messages[locale].title}
        </Link>
      </p>
      <nav className="flex flex-col items-start gap-3 sm:flex-row sm:gap-5 lg:ml-auto">
        <a href={DOWNLOAD_URL} className={`hidden sm:inline ${LINK}`}>
          {messages[locale].download}
        </a>
        {(Object.keys(LEGAL) as LegalName[]).map((name) => (
          <Link
            key={name}
            href={pagePaths(legalPath(name))[locale]}
            className={LINK}
          >
            {LEGAL[name][locale].title}
          </Link>
        ))}
        <a href={GITHUB_URL} className={LINK}>
          GitHub
        </a>
      </nav>
      <p>{year > START_YEAR ? `${START_YEAR}–${year}` : START_YEAR}</p>
    </footer>
  );
}
