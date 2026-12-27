/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/layout
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata#manifest
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-viewport
 */
import type { Metadata, Viewport } from "next";
import { Document } from "@/components/Document";
import { UpdateNotice } from "@/components/UpdateNotice";
import { WindowHeader } from "@/components/WindowHeader";
import { messages } from "@/lib/messages";
import { MANIFEST_PATH } from "@/lib/paths";
import { getTheme } from "@/lib/preferences";
import { getLocale } from "@/lib/session";
import { appColors } from "@/lib/theme-color";

export const metadata: Metadata = {
  title: { default: "Kolas", template: "%s — Kolas" },
  robots: { index: false },
  manifest: MANIFEST_PATH,
};

/** Returns the viewport with the color of the window for the chosen colors. */
export async function generateViewport(): Promise<Viewport> {
  return { viewportFit: "cover", themeColor: appColors(await getTheme()) };
}

/** Document of the working part in the language and the colors of the user. */
export default async function Layout({ children }: LayoutProps<"/app">) {
  const [locale, theme] = await Promise.all([getLocale(), getTheme()]);
  const { app: texts } = messages[locale];
  return (
    <Document locale={locale} theme={theme}>
      <WindowHeader />
      {children}
      <UpdateNotice
        locale={locale}
        text={texts.updateReady}
        action={texts.update}
      />
    </Document>
  );
}
