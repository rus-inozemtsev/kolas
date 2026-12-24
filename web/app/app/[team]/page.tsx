/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/page
 */
import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { BoardPage } from "@/components/BoardPage";
import { TaskPanel } from "@/components/TaskPanel";
import { TeamMissing } from "@/components/TeamMissing";
import { loadColumns, loadSummary, loadTask } from "@/lib/board";
import { messages } from "@/lib/messages";
import { type BoardQuery, boardPath } from "@/lib/paths";
import { getLocale, requireSession } from "@/lib/session";

/** Names of the parameters of the address. */
const PARAMS = ["q", "who", "task", "todo", "doing", "done"] as const;

/** Properties of the page. */
type Props = PageProps<"/app/[team]">;

/** Returns the parameters of the address that have one value. */
async function readQuery(searchParams: Props["searchParams"]) {
  const values = await searchParams;
  const query: BoardQuery = {};
  for (const name of PARAMS) {
    const value = values[name];
    if (typeof value === "string") {
      query[name] = value;
    }
  }
  return query;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { team: teamId } = await params;
  const { teams } = await requireSession(boardPath(teamId));
  return { title: teams.find(({ id }) => id === teamId)?.name };
}

/** Board of a team with the open task. */
export default async function Page({ params, searchParams }: Props) {
  const [{ team: teamId }, query] = await Promise.all([
    params,
    readQuery(searchParams),
  ]);
  const { account, teams } = await requireSession(boardPath(teamId, query));
  const team = teams.find(({ id }) => id === teamId);
  if (!team) {
    return <TeamMissing />;
  }
  const [locale, summary, task, columns] = await Promise.all([
    getLocale(),
    loadSummary(teamId),
    query.task ? loadTask(teamId, query.task) : null,
    loadColumns(teamId, account.id, query),
  ]);
  return (
    <AppShell
      key={teamId}
      team={team}
      teams={teams}
      members={summary.members}
      count={summary.count}
      accountId={account.id}
      who={query.who ?? ""}
      query={query.q}
      texts={messages[locale].app}
    >
      <BoardPage
        locale={locale}
        team={team}
        account={account}
        members={summary.members}
        columns={columns}
        query={query}
      />
      {query.task && (
        <TaskPanel
          key={query.task}
          locale={locale}
          teamId={teamId}
          taskId={query.task}
          data={task}
          members={summary.members}
          accountId={account.id}
          closePath={boardPath(teamId, { ...query, task: undefined })}
        />
      )}
    </AppShell>
  );
}
