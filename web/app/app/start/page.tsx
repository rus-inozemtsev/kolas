/**
 * @see https://nextjs.org/docs/app/api-reference/functions/redirect
 */
import { redirect } from "next/navigation";
import { authPageUrl } from "@/lib/env";
import { APP_PATH } from "@/lib/paths";
import { getLocale, getSession } from "@/lib/session";

/** Opens the working part, or the registration for a visitor who is not signed in. */
export default async function Page() {
  redirect(
    (await getSession())
      ? APP_PATH
      : authPageUrl(await getLocale(), "/sign-up", APP_PATH),
  );
}
