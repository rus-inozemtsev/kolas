/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/layout
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-viewport
 */
import type { Metadata, Viewport } from "next";
import { Document } from "@/components/Document";
import { WindowHeader } from "@/components/WindowHeader";
import { getTheme } from "@/lib/preferences";
import { getLocale } from "@/lib/session";

export const metadata: Metadata = {
  title: { default: "Kolas", template: "%s — Kolas" },
  robots: { index: false },
};

/** Colors of the window around the page. They match the background of the working part. */
const COLORS = { light: "#fff7ed", dark: "#0a0a0a" };

/** Returns the viewport with the color of the window for the chosen colors. */
export async function generateViewport(): Promise<Viewport> {
  const theme = await getTheme();
  return {
    viewportFit: "cover",
    themeColor:
      theme === "system"
        ? [
            { media: "(prefers-color-scheme: light)", color: COLORS.light },
            { media: "(prefers-color-scheme: dark)", color: COLORS.dark },
          ]
        : COLORS[theme],
  };
}

/** Document of the working part in the language and the colors of the user. */
export default async function Layout({ children }: LayoutProps<"/app">) {
  const [locale, theme] = await Promise.all([getLocale(), getTheme()]);
  return (
    <Document locale={locale} theme={theme}>
      <WindowHeader />
      {children}
    </Document>
  );
}
