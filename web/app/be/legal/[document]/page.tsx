/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 */
import { LegalPage } from "@/components/LegalPage";
import { legalMetadata } from "@/lib/metadata";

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
