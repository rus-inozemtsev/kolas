/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes
 */
import { LegalPage } from "@/components/LegalPage";
import { legalMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: PageProps<"/legal/[document]">) {
  return legalMetadata("en", (await params).document);
}

export default async function Page({ params }: PageProps<"/legal/[document]">) {
  return <LegalPage locale="en" name={(await params).document} />;
}
