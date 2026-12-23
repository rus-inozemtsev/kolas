/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-metadata
 * @see https://nextjs.org/docs/app/api-reference/functions/connection
 */
import type { Metadata } from "next";
import { connection } from "next/server";
import { publicUrl } from "@/lib/env";
import { LOCALES, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";

/**
 * Builds the metadata of the home page in one language.
 *
 * - waits for a request to read the public address
 * - sets the canonical address and the addresses in the other languages
 * - fills the preview card
 */
export async function homeMetadata(locale: Locale): Promise<Metadata> {
  await connection();
  const { title, description } = messages[locale];
  const url = LOCALES[locale];
  return {
    metadataBase: publicUrl(),
    title,
    description,
    alternates: {
      canonical: url,
      languages: { ...LOCALES, "x-default": LOCALES.be },
    },
    openGraph: { type: "website", siteName: "Kolas", url, title, description },
  };
}
