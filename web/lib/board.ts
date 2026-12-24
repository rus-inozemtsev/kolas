import { callApi } from "@/lib/server-api";
import { type BoardQuery, MINE } from "@/lib/paths";
import {
  type Member,
  STATUSES,
  type Status,
  type Task,
  type TaskCount,
  type TaskFile,
  type TaskPage,
} from "@/lib/types";

/** Number of tasks that a column shows at first and adds on request. */
export const COLUMN_STEP = 50;

/** Largest number of tasks in a column. */
const COLUMN_LIMIT = 1000;

/** Tasks of one column with the number of requested ones. */
export interface Column extends TaskPage {
  status: Status;
  limit: number;
}

/** Members of a team and the numbers of its tasks. */
export interface TeamSummary {
  members: Member[];
  count: TaskCount;
}

/** Returns the size of a column from the address, within the limits. */
function columnLimit(value: string | undefined): number {
  const limit = Number.parseInt(value ?? "", 10) || COLUMN_STEP;
  return Math.min(Math.max(limit, COLUMN_STEP), COLUMN_LIMIT);
}

/** Loads the members of a team and the numbers of its tasks. */
export async function loadSummary(teamId: string): Promise<TeamSummary> {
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
export async function loadColumns(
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
      if (query.who) {
        params.set("assignee", query.who === MINE ? accountId : query.who);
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
export async function loadTask(
  teamId: string,
  taskId: string,
): Promise<{ task: Task; files: TaskFile[] } | null> {
  const path = `/api/teams/${encodeURIComponent(teamId)}/tasks/${encodeURIComponent(taskId)}`;
  const [task, files] = await Promise.all([
    callApi<Task>("GET", path),
    callApi<TaskFile[]>("GET", `${path}/files`),
  ]);
  return task.data && { task: task.data, files: files.data ?? [] };
}
