/**
 * @see https://nextjs.org/docs/app/api-reference/functions/redirect
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FirstTeam } from "@/components/FirstTeam";
import {
  APP_PATH,
  boardPath,
  NEW_TASK_PARAM,
  NEW_TASK_PATH,
} from "@/lib/paths";
import { TEAM_COOKIE } from "@/lib/cookie-names";
import { getLocale, requireSession } from "@/lib/session";

/**
 * First screen of the working part.
 *
 * - passes the request for a new task from the shortcut of the installed app
 * - opens the last team of the user, or the first one
 * - offers to create a team to a user without teams
 */
export default async function Page({ searchParams }: PageProps<"/app">) {
  const isNewTask = NEW_TASK_PARAM in (await searchParams);
  const { account, teams } = await requireSession(
    isNewTask ? NEW_TASK_PATH : APP_PATH,
  );
  const lastId = (await cookies()).get(TEAM_COOKIE)?.value;
  const team = teams.find(({ id }) => id === lastId) ?? teams.at(0);
  if (team) {
    redirect(
      boardPath(team.id, { [NEW_TASK_PARAM]: isNewTask ? "1" : undefined }),
    );
  }
  return <FirstTeam locale={await getLocale()} account={account} />;
}
