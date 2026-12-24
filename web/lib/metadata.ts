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

/** Size of the preview images. */
const IMAGE_SIZE = { width: 1200, height: 630 };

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
    openGraph: {
      type: "website",
      siteName: "Kolas",
      url,
      title,
      description,
      images: [
        {
          url: `/opengraph/${locale}.png`,
          ...IMAGE_SIZE,
          alt: messages[locale].title,
        },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}

/** Builds the metadata of the home page in one language. */
export async function homeMetadata(locale: Locale): Promise<Metadata> {
  const { title, description } = messages[locale];
  return pageMetadata({ locale, title, description, paths: LOCALES });
}

/** Builds the metadata of the page for an address that does not exist. */
export function missingMetadata(locale: Locale): Metadata {
  return { title: `${messages[locale].missing.title} — Kolas` };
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
