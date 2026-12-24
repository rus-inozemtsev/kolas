import {
  assigneeFilter,
  type Column,
  columnLimit,
  type TaskDetails,
  type TeamSummary,
  type WorkspaceView,
} from "@/lib/board";
import type { BoardQuery, Place } from "@/lib/paths";
import { callApi } from "@/lib/server-api";
import type { Session } from "@/lib/session";
import {
  type Member,
  STATUSES,
  type Task,
  type TaskCount,
  type TaskFile,
  type TaskPage,
} from "@/lib/types";

/** Loads the members of a team and the numbers of its tasks. */
async function loadSummary(teamId: string): Promise<TeamSummary> {
  const path = `/api/teams/${encodeURIComponent(teamId)}`;
  const [members, count] = await Promise.all([
    callApi<Member[]>("GET", `${path}/members`),
    callApi<TaskCount>("GET", `${path}/tasks/count`),
  ]);
  return {
    members: members.data ?? [],
    count: count.data ?? { all: 0, mine: 0 },
  };
}

/** Loads the columns of a board that meet the conditions from its address. */
async function loadColumns(
  teamId: string,
  accountId: string,
  query: BoardQuery,
): Promise<Column[]> {
  return Promise.all(
    STATUSES.map(async (status) => {
      const limit = columnLimit(query[status]);
      const params = new URLSearchParams({ status, limit: String(limit) });
      if (query.q) {
        params.set("q", query.q.slice(0, 200));
      }
      const assignee = assigneeFilter(query, accountId);
      if (assignee) {
        params.set("assignee", assignee);
      }
      const { data } = await callApi<TaskPage>(
        "GET",
        `/api/teams/${encodeURIComponent(teamId)}/tasks?${params}`,
      );
      return {
        status,
        limit,
        ...(data ?? { items: [], hasMore: false, total: 0 }),
      };
    }),
  );
}

/** Loads a task with its files, or returns null if the task is not available. */
async function loadTask(
  teamId: string,
  taskId: string,
): Promise<TaskDetails | null> {
  const path = `/api/teams/${encodeURIComponent(teamId)}/tasks/${encodeURIComponent(taskId)}`;
  const [task, files] = await Promise.all([
    callApi<Task>("GET", path),
    callApi<TaskFile[]>("GET", `${path}/files`),
  ]);
  return task.data && { task: task.data, files: files.data ?? [] };
}

/**
 * Loads everything that the first screen of an address shows.
 *
 * - finds the team of the address among the teams of the user
 * - loads the members, and on a board also the columns and the open task
 */
export async function loadView(
  { account, teams }: Session,
  { teamId, isSettings, query }: Place,
): Promise<WorkspaceView> {
  const team = teams.find(({ id }) => id === teamId) ?? null;
  const [summary, columns, details] = await Promise.all([
    team ? loadSummary(team.id) : { members: [], count: { all: 0, mine: 0 } },
    team && !isSettings ? loadColumns(team.id, account.id, query) : [],
    team && query.task ? loadTask(team.id, query.task) : null,
  ]);
  return {
    account,
    teams,
    team,
    ...summary,
    columns,
    details,
    isPartial: false,
  };
}
