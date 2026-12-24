/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
import { LegalPage } from "@/components/LegalPage";
import { LEGAL_NAMES } from "@/lib/legal";
import { legalMetadata } from "@/lib/metadata";

/** Lists the documents to render during the build. */
export const generateStaticParams = () =>
  LEGAL_NAMES.map((document) => ({ document }));

export async function generateMetadata({
  params,
}: PageProps<"/be/legal/[document]">) {
  return legalMetadata("be", (await params).document);
}

export default async function Page({
  params,
}: PageProps<"/be/legal/[document]">) {
  return <LegalPage locale="be" name={(await params).document} />;
}
