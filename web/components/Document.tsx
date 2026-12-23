/**
 * @see https://nextjs.org/docs/app/api-reference/components/font
 * @see https://nextjs.org/docs/app/guides/preventing-flash-before-hydration
 */
import { Kurale, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { CookieNotice } from "@/components/CookieNotice";
import type { Locale } from "@/lib/locales";
import { VISITOR_SCRIPT } from "@/lib/visitor";
import "@/app/globals.css";

const kurale = Kurale({
  variable: "--font-kurale",
  weight: "400",
  subsets: ["cyrillic", "latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["cyrillic", "latin"],
});

/** Properties of the document. */
interface DocumentProps {
  locale: Locale;
  children: ReactNode;
}

/**
 * HTML document in one language.
 *
 * - runs the script that describes the visitor before the first paint
 * - shows the page and the message about cookies
 */
export function Document({ locale, children }: DocumentProps) {
  return (
    <html
      lang={locale}
      className={`${kurale.variable} ${manrope.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: VISITOR_SCRIPT }} />
      </head>
      <body>
        {children}
        <CookieNotice locale={locale} />
      </body>
    </html>
  );
}
