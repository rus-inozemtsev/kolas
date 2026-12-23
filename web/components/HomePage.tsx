/**
 * @see https://nextjs.org/docs/app/api-reference/functions/redirect
 */
import { redirect } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Landing } from "@/components/Landing";
import { Workspace } from "@/components/Workspace";
import { accountUrl, authPageUrl } from "@/lib/env";
import { LOCALES, type Locale } from "@/lib/locales";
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
  return (
    <div className="flex min-h-svh flex-col">
      <Workspace
        locale={locale}
        account={session.account}
        initialTeams={session.teams}
        accountUrl={accountUrl(locale)}
      />
      <div className="mx-auto mt-auto w-full max-w-6xl px-6 pt-10 pb-6">
        <Footer locale={locale} />
      </div>
    </div>
  );
}
