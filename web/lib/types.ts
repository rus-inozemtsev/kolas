/** Signed-in user. */
export interface Account {
  id: string;
  name: string | null;
  email: string | null;
  /** Language that the user chose for all products. */
  language: string | null;
}

/** Role of a member of a team. */
export type Role = "owner" | "member";

/** Team with the role of the signed-in user. */
export interface Team {
  id: string;
  name: string;
  role: Role;
  createdAt: string;
  revision?: number;
}

/** Member of a team. */
export interface Member {
  userId: string;
  name: string | null;
  email: string | null;
  role: Role;
  createdAt: string;
  revision?: number;
}

/** Statuses of a task in the order of the columns. */
export const STATUSES = ["todo", "doing", "done"] as const;

/** Status of a task. */
export type Status = (typeof STATUSES)[number];

/** Task of a team. */
export interface Task {
  id: string;
  /** Number inside the team. The service gives it when it receives the task. */
  number?: number;
  title: string;
  description: string;
  status: Status;
  assigneeId: string | null;
  createdAt: string;
  revision?: number;
}

/** Task in a list. */
export interface TaskItem extends Task {
  fileCount: number;
}

/** Part of a task list. */
export interface TaskPage {
  items: TaskItem[];
  hasMore: boolean;
  /** Number of all tasks that meet the conditions. */
  total: number;
}

/** Numbers of the tasks of a team. */
export interface TaskCount {
  all: number;
  /** Tasks assigned to the user. */
  mine: number;
}

/** File of a task. */
export interface TaskFile {
  id: string;
  name: string;
  size: number;
  createdAt: string;
  revision?: number;
}

/** New invitation to a team. */
export interface Invite {
  token: string;
}

/** Returns the text by which a member is recognized. */
export function memberName({ name, email }: Pick<Member, "name" | "email">) {
  return name?.trim() || email || "?";
}
