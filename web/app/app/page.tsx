/**
 * @see https://nextjs.org/docs/app/api-reference/functions/redirect
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FirstTeam } from "@/components/FirstTeam";
import { APP_PATH, boardPath } from "@/lib/paths";
import { TEAM_COOKIE } from "@/lib/preferences";
import { getLocale, requireSession } from "@/lib/session";

/**
 * First screen of the working part.
 *
 * - opens the last team of the user, or the first one
 * - offers to create a team to a user without teams
 */
export default async function Page() {
  const { account, teams } = await requireSession(APP_PATH);
  const lastId = (await cookies()).get(TEAM_COOKIE)?.value;
  const team = teams.find(({ id }) => id === lastId) ?? teams.at(0);
  if (team) {
    redirect(boardPath(team.id));
  }
  return <FirstTeam locale={await getLocale()} account={account} />;
}
