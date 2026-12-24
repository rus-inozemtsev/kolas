/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-viewport
 */
import type { Metadata, Viewport } from "next";
import { isLegalName, LEGAL, legalPath } from "@/lib/legal";
import { DEFAULT_LOCALE, LOCALES, pagePaths, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { SITE_URL } from "@/lib/site";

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
 * - sets the canonical address and the addresses in the other languages
 * - fills the preview card
 */
function pageMetadata({
  locale,
  title,
  description,
  paths,
}: PageDescription): Metadata {
  const url = paths[locale];
  return {
    metadataBase: new URL(SITE_URL),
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
export function homeMetadata(locale: Locale): Metadata {
  const { title, description } = messages[locale];
  return pageMetadata({ locale, title, description, paths: LOCALES });
}

/** Builds the metadata of the page for an address that does not exist. */
export function missingMetadata(locale: Locale): Metadata {
  return { title: `${messages[locale].missing.title} — Kolas` };
}

/** Builds the metadata of a legal document. The metadata is empty if there is no such document. */
export function legalMetadata(locale: Locale, name: string): Metadata {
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
