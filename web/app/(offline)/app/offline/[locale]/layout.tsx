/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata#manifest
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Document } from "@/components/Document";
import { isLocale, LOCALES } from "@/lib/locales";
import { MANIFEST_PATH } from "@/lib/paths";
import { appColors } from "@/lib/theme-color";

export const dynamicParams = false;

export const metadata: Metadata = {
  title: "Kolas",
  robots: { index: false },
  manifest: MANIFEST_PATH,
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: appColors("system"),
};

export const generateStaticParams = () =>
  Object.keys(LOCALES).map((locale) => ({ locale }));

/** Properties of the layout. */
interface LayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

/** Document of the page that opens without a connection. */
export default async function Layout({ children, params }: LayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  return (
    <Document locale={locale} theme="system" isOffline>
      {children}
    </Document>
  );
}
