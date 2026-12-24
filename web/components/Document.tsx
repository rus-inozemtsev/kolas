/**
 * @see https://nextjs.org/docs/app/api-reference/components/font
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { CookieNotice } from "@/components/CookieNotice";
import type { Locale } from "@/lib/locales";
import type { Theme } from "@/lib/preferences";
import { APP_SCRIPT, VISITOR_SCRIPT } from "@/lib/visitor";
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
  children: ReactNode;
}

/**
 * HTML document in one language.
 *
 * - runs the script that describes the visitor before the first paint
 * - shows the page and the message about cookies
 */
export function Document({ locale, theme, children }: DocumentProps) {
  return (
    <html
      lang={locale}
      data-product="kolas"
      data-colors={theme}
      className={`${commissioner.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: theme ? VISITOR_SCRIPT + APP_SCRIPT : VISITOR_SCRIPT,
          }}
        />
      </head>
      <body>
        {children}
        <CookieNotice locale={locale} />
      </body>
    </html>
  );
}
