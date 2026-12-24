/**
 * @see https://nextjs.org/docs/app/api-reference/functions/redirect
 */
import { redirect } from "next/navigation";
import { accountUrl } from "@/lib/env";
import { getLocale } from "@/lib/session";

/** Opens the account page of the auth service in the language of the user. */
export default async function Page() {
  redirect(accountUrl(await getLocale()));
}
