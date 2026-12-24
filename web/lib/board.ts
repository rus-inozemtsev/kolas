import { type BoardQuery, MINE } from "@/lib/paths";
import type {
  Account,
  Member,
  Status,
  Task,
  TaskCount,
  TaskFile,
  TaskPage,
  Team,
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

/** Task with its files. */
export interface TaskDetails {
  task: Task;
  files: TaskFile[];
}

/** Everything that the working part shows at one address. */
export interface WorkspaceView extends TeamSummary {
  account: Account;
  teams: Team[];
  /** Team from the address, or null if the user is not in it. */
  team: Team | null;
  columns: Column[];
  /** Open task, or null if it is not available. */
  details: TaskDetails | null;
  /** Tells whether the device has received only a part of the team so far. */
  isPartial: boolean;
}

/** Returns the size of a column from the address, within the limits. */
export function columnLimit(value: string | undefined): number {
  const limit = Number.parseInt(value ?? "", 10) || COLUMN_STEP;
  return Math.min(Math.max(limit, COLUMN_STEP), COLUMN_LIMIT);
}

/** Returns the identifier of the assignee by which the address filters the tasks. */
export function assigneeFilter(
  { who }: BoardQuery,
  accountId: string,
): string | undefined {
  return who === MINE ? accountId : who;
}
