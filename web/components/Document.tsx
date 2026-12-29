/**
 * @see https://nextjs.org/docs/app/api-reference/components/font
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Analytics } from "@/components/Analytics";
import { CookieNotice } from "@/components/CookieNotice";
import { Tooltip } from "@/components/Tooltip";
import type { Locale } from "@/lib/locales";
import type { Theme } from "@/lib/themes";
import {
  SIDEBAR_SCRIPT,
  THEME_COOKIE_SCRIPT,
  THEME_SCRIPT,
  VISITOR_SCRIPT,
} from "@/lib/visitor";
import "@/app/globals.css";

const commissioner = localFont({
  src: "../fonts/commissioner.woff2",
  variable: "--font-commissioner",
  weight: "400 700",
  style: "oblique 0deg 12deg",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** Properties of the document. */
interface DocumentProps {
  locale: Locale;
  /** Colors of the working part. The other pages have no choice of colors. */
  theme?: Theme;
  /** Whether the page is prepared for all users, without the data of the server. */
  isOffline?: boolean;
  /** Address of the website for the page inside the Mac app. */
  desktopSite?: string;
  children: ReactNode;
}

/** Returns the scripts that run before the first paint of a page. */
function documentScript(theme?: Theme, isOffline?: boolean): string {
  if (!theme) {
    return VISITOR_SCRIPT;
  }
  return [
    VISITOR_SCRIPT,
    SIDEBAR_SCRIPT,
    isOffline ? THEME_COOKIE_SCRIPT : "",
    THEME_SCRIPT,
  ].join("");
}

/**
 * HTML document in one language.
 *
 * - runs the script that describes the visitor before the first paint
 * - shows the page, the tooltips of the working part and the message about cookies
 */
export function Document({
  locale,
  theme,
  isOffline,
  desktopSite,
  children,
}: DocumentProps) {
  return (
    <html
      lang={locale}
      data-product="kolas"
      data-colors={theme}
      data-desktop={desktopSite && ""}
      data-site={desktopSite}
      className={`${commissioner.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: documentScript(theme, isOffline),
          }}
        />
      </head>
      <body>
        {children}
        {theme && <Tooltip />}
        {!desktopSite && (
          <>
            <CookieNotice locale={locale} />
            <Analytics />
          </>
        )}
      </body>
    </html>
  );
}
