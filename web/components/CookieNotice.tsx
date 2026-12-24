/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { CloseCookieNotice } from "@/components/CloseCookieNotice";
import { legalPath } from "@/lib/legal";
import { pagePaths, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";

/**
 * Message about cookies.
 *
 * - shows the text with a link to the privacy policy and the close button
 * - stands at the end of a website page on a narrow screen
 * - lies over the page on a wide screen and above the bottom bar of the board
 * - stays hidden after the visitor closes it
 */
export function CookieNotice({ locale }: { locale: Locale }) {
  const { cookies } = messages[locale];
  return (
    <aside
      aria-label={cookies.title}
      className="fixed inset-x-4 bottom-[calc(var(--bottom-bar,0px)+1rem)] z-30 flex flex-col items-start gap-3 rounded-panel border border-line bg-background p-4 text-base shadow-lg sm:left-auto sm:max-w-sm max-sm:website:static max-sm:website:mx-4 max-sm:website:mb-4 max-sm:website:shadow-none cookie-notice-closed:hidden desktop:hidden"
    >
      <p className="leading-snug">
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
