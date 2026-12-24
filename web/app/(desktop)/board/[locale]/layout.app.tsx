/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Document } from "@/components/Document";
import { publicUrl } from "@/lib/env";
import { isLocale, LOCALES } from "@/lib/locales";
import { appColors } from "@/lib/theme-color";

export const dynamicParams = false;

export const metadata: Metadata = {
  title: "Kolas",
  robots: { index: false },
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

/** Document of the working part inside the Mac app. */
export default async function Layout({ children, params }: LayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }
  return (
    <Document
      locale={locale}
      theme="system"
      isOffline
      desktopSite={publicUrl().origin}
    >
      {children}
    </Document>
  );
}
