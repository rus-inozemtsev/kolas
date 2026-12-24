/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 */
import Link from "next/link";
import { CloseCookieNotice } from "@/components/CloseCookieNotice";
import { legalPath } from "@/lib/legal";
import { pagePaths, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";

/** Properties of the message about cookies. */
interface CookieNoticeProps {
  locale: Locale;
  /** Tells whether the page belongs to the working part, which takes the whole screen of a phone. */
  isInApp: boolean;
}

/**
 * Message about cookies.
 *
 * - shows the text with a link to the privacy policy and the close button
 * - stands at the end of the page on a narrow screen and lies over the corner of a wide one
 * - is hidden on a narrow screen of the working part
 * - stays hidden after the visitor closes it
 */
export function CookieNotice({ locale, isInApp }: CookieNoticeProps) {
  const { cookies } = messages[locale];
  return (
    <aside
      aria-label={cookies.title}
      className={`mx-4 mb-4 flex flex-col items-start gap-3 rounded-panel border border-line bg-background p-4 text-base sm:fixed sm:right-4 sm:bottom-4 sm:z-30 sm:m-0 sm:max-w-sm sm:shadow-lg cookie-notice-closed:hidden desktop:hidden ${isInApp ? "max-sm:hidden" : ""}`}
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
