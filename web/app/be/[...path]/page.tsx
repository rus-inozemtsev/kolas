/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes#catch-all-segments
 * @see https://nextjs.org/docs/app/api-reference/functions/not-found
 */
import { notFound } from "next/navigation";
import { missingMetadata } from "@/lib/metadata";

export const generateMetadata = () => missingMetadata("be");

/** Shows the "not found" page for the addresses without a page. */
export default function Page() {
  notFound();
}
