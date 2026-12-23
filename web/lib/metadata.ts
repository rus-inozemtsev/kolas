/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-viewport
 * @see https://nextjs.org/docs/app/api-reference/functions/connection
 */
import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { publicUrl } from "@/lib/env";
import { isLegalName, LEGAL, legalPath } from "@/lib/legal";
import { DEFAULT_LOCALE, LOCALES, pagePaths, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";

export const viewport: Viewport = { themeColor: "#fff7ed" };

/** Contents of the metadata of one page. */
interface PageDescription {
  locale: Locale;
  title: string;
  description: string;
  paths: Record<Locale, string>;
}

/**
 * Builds the metadata of a page in one language.
 *
 * - waits for a request to read the public address
 * - sets the canonical address and the addresses in the other languages
 * - fills the preview card
 */
async function pageMetadata({
  locale,
  title,
  description,
  paths,
}: PageDescription): Promise<Metadata> {
  await connection();
  const url = paths[locale];
  return {
    metadataBase: publicUrl(),
    title,
    description,
    alternates: {
      canonical: url,
      languages: { ...paths, "x-default": paths[DEFAULT_LOCALE] },
    },
    openGraph: { type: "website", siteName: "Kolas", url, title, description },
  };
}

/** Builds the metadata of the home page in one language. */
export async function homeMetadata(locale: Locale): Promise<Metadata> {
  const { title, description } = messages[locale];
  return pageMetadata({ locale, title, description, paths: LOCALES });
}

/** Builds the metadata of a legal document. The metadata is empty if there is no such document. */
export async function legalMetadata(
  locale: Locale,
  name: string,
): Promise<Metadata> {
  if (!isLegalName(name)) {
    return {};
  }
  const { title, description } = LEGAL[name][locale];
  return pageMetadata({
    locale,
    title: `${title} — Kolas`,
    description,
    paths: pagePaths(legalPath(name)),
  });
}
