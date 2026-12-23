/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 */
import { LegalPage } from "@/components/LegalPage";
import { legalMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/ru/legal/[document]">) {
  return legalMetadata("ru", (await params).document);
}

export default async function Page({
  params,
}: PageProps<"/ru/legal/[document]">) {
  return <LegalPage locale="ru" name={(await params).document} />;
}
