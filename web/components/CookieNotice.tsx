/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { CloseCookieNotice } from "@/components/CloseCookieNotice";
import { legalPath } from "@/lib/legal";
import { pagePaths, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";

/**
 * Message about cookies over the page.
 *
 * - shows the text with a link to the privacy policy and the close button
 * - takes the whole width at the bottom of a phone and a corner of a wide screen
 * - stays hidden after the visitor closes it
 */
export function CookieNotice({ locale }: { locale: Locale }) {
  const { cookies } = messages[locale];
  return (
    <aside
      aria-label={cookies.title}
      className="fixed inset-x-0 bottom-0 z-30 flex items-end gap-3 border-t border-line bg-background px-gutter pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-sm shadow-lg sm:right-4 sm:bottom-4 sm:left-auto sm:max-w-sm sm:flex-col sm:items-start sm:rounded-control sm:border sm:p-4 sm:text-base cookie-notice-closed:hidden desktop:hidden"
    >
      <p className="flex-1 leading-snug">
        {cookies.text}{" "}
        <Link
          href={pagePaths(legalPath("privacy"))[locale]}
          className="border-b border-foreground/25 hover:border-foreground"
        >
          {cookies.more}
        </Link>
      </p>
      <CloseCookieNotice label={cookies.close} />
    </aside>
  );
}
