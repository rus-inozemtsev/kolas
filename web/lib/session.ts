/**
 * @see https://react.dev/reference/react/cache
 * @see https://nextjs.org/docs/app/api-reference/functions/redirect
 */
import { redirect } from "next/navigation";
import { cache } from "react";
import { authPageUrl } from "@/lib/env";
import { savedLocale } from "@/lib/preferences";
import { isLocale, type Locale } from "@/lib/locales";
import { callApi } from "@/lib/server-api";
import type { Account, Team } from "@/lib/types";

/** Data of a signed-in visitor. */
export interface Session {
  account: Account;
  teams: Team[];
}

/** Returns the account and the teams of the visitor, or null if the visitor is not signed in. */
export const getSession = cache(async (): Promise<Session | null> => {
  const [{ data: account }, { data: teams }] = await Promise.all([
    callApi<Account>("GET", "/api/me"),
    callApi<Team[]>("GET", "/api/teams"),
  ]);
  return account && teams && { account, teams };
});

/** Returns the data of the visitor. A visitor without a session goes to the sign-in page and then returns to the given address. */
export async function requireSession(returnPath: string): Promise<Session> {
  const session = await getSession();
  if (!session) {
    redirect(authPageUrl(await savedLocale(), "/sign-in", returnPath));
  }
  return session;
}

/** Returns the language of the working part: from the account, or from the browser. */
export async function getLocale(): Promise<Locale> {
  const language = (await getSession())?.account.language;
  return isLocale(language) ? language : savedLocale();
}
