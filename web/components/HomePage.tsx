/**
 * @see https://nextjs.org/docs/app/api-reference/functions/redirect
 */
import { redirect } from "next/navigation";
import { Landing } from "@/components/Landing";
import { Workspace } from "@/components/Workspace";
import { accountUrl, authPageUrl } from "@/lib/env";
import { LEGAL, LEGAL_NAMES, legalPath } from "@/lib/legal";
import { ABOUT_PATH, LOCALES, pagePaths, type Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { getSession } from "@/lib/session";

/** Properties of the home page. */
interface HomePageProps {
  locale: Locale;
  searchParams: PageProps<"/">["searchParams"];
}

/**
 * Home page: the tasks of a signed-in visitor, or the landing page.
 *
 * - sends a visitor with a link to a team or an invitation to the sign-in page
 * - keeps the link, so that the sign-in returns to it
 */
export async function HomePage({ locale, searchParams }: HomePageProps) {
  const [session, params] = await Promise.all([getSession(), searchParams]);
  if (!session && (params.invite || params.team)) {
    const query = new URLSearchParams();
    for (const name of ["invite", "team", "task"]) {
      const value = params[name];
      if (typeof value === "string") {
        query.set(name, value);
      }
    }
    redirect(authPageUrl(locale, "/sign-in", `${LOCALES[locale]}?${query}`));
  }
  if (!session) {
    return <Landing locale={locale} />;
  }
  const links = [
    { title: messages[locale].about, href: pagePaths(ABOUT_PATH)[locale] },
    ...LEGAL_NAMES.map((name) => ({
      title: LEGAL[name][locale].title,
      href: pagePaths(legalPath(name))[locale],
    })),
  ];
  return (
    <Workspace
      locale={locale}
      account={session.account}
      initialTeams={session.teams}
      accountUrl={accountUrl(locale)}
      links={links}
    />
  );
}
