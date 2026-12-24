import {
  assigneeFilter,
  type Column,
  columnLimit,
  type TaskDetails,
  type WorkspaceView,
} from "@/lib/board";
import {
  byCreation,
  KINDS,
  type LocalState,
  readKind,
  readMembers,
  readTeams,
} from "@/lib/local-data";
import type { Place } from "@/lib/paths";
import { type Account, STATUSES, type Task, type TaskFile } from "@/lib/types";
import type { Row } from "plotno-sync/protocol";

/** File with the identifier of its task. */
type LocalFile = TaskFile & { taskId: string };

/** Compares two tasks, so that the new ones are the first. A task without a number is newer than the others. */
function compareTasks(a: Task, b: Task): number {
  if (a.number !== b.number) {
    return (b.number ?? Infinity) - (a.number ?? Infinity);
  }
  return b.createdAt.localeCompare(a.createdAt);
}

/** Tells whether a task contains each word of a search. */
function matches({ title, description }: Task, words: string[]): boolean {
  const text = `${title}\n${description}`.toLowerCase();
  return words.every((word) => text.includes(word));
}

/** Divides the tasks that meet the conditions of an address into the columns. */
function buildColumns(
  tasks: Task[],
  files: LocalFile[],
  accountId: string,
  { query }: Place,
): Column[] {
  const assignee = assigneeFilter(query, accountId);
  const words = (query.q ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const found = tasks
    .filter((task) => !assignee || task.assigneeId === assignee)
    .filter((task) => matches(task, words))
    .sort(compareTasks);
  const counts = Map.groupBy(files, ({ taskId }) => taskId);
  return STATUSES.map((status) => {
    const all = found.filter((task) => task.status === status);
    const limit = columnLimit(query[status]);
    return {
      status,
      limit,
      total: all.length,
      hasMore: all.length > limit,
      items: all.slice(0, limit).map((task) => ({
        ...task,
        fileCount: counts.get(task.id)?.length ?? 0,
      })),
    };
  });
}

/** Builds everything that an address shows from the data on the device. */
export function buildView(
  state: LocalState,
  account: Account,
  place: Place,
): WorkspaceView {
  const { teamId, query } = place;
  const teams = readTeams(state, account.id);
  const team = teams.find(({ id }) => id === teamId) ?? null;
  const tasks = team ? readKind<Task>(state, team.id, "task") : [];
  const files = team ? readKind<LocalFile>(state, team.id, "file") : [];
  const task = tasks.find(({ id }) => id === query.task);
  const details: TaskDetails | null = task
    ? {
        task,
        files: files
          .filter(({ taskId }) => taskId === task.id)
          .sort(byCreation),
      }
    : null;
  return {
    account,
    teams,
    team,
    members: team ? readMembers(state, team.id) : [],
    count: {
      all: tasks.length,
      mine: tasks.filter(({ assigneeId }) => assigneeId === account.id).length,
    },
    columns: buildColumns(tasks, files, account.id, place),
    details,
    isPartial: team !== null && state.scopes.get(team.id)?.cursor === undefined,
  };
}

/** Turns data that the server rendered into rows, so that the user can change it before the first exchange. */
export function describeRows({
  teams,
  team,
  account,
  members,
  columns,
  details,
}: WorkspaceView): { scope: string; rows: Row[] }[] {
  const describe = (
    kind: keyof typeof KINDS,
    id: string,
    { revision = 0, ...fields }: object & { revision?: number },
  ): Row => ({ kind, id, revision, fields });
  const tasks = new Map(
    columns
      .flatMap(({ items }) => items)
      .map((task) => [task.id, task as Task]),
  );
  if (details) {
    tasks.set(details.task.id, details.task);
  }
  return teams.map((item) => {
    const me = {
      userId: account.id,
      name: account.name,
      email: account.email,
      role: item.role,
      createdAt: item.createdAt,
    };
    const isOpen = item.id === team?.id;
    return {
      scope: item.id,
      rows: [
        describe("team", item.id, item),
        ...(isOpen ? members : [me]).map((member) =>
          describe("member", member.userId, member),
        ),
        ...(isOpen ? [...tasks.values()] : []).map((task) =>
          describe("task", task.id, task),
        ),
        ...(isOpen && details ? details.files : []).map((file) =>
          describe("file", file.id, {
            ...file,
            taskId: details?.task.id,
          } as TaskFile),
        ),
      ],
    };
  });
}
