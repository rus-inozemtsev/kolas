/** Signed-in user. */
export interface Account {
  id: string;
  name: string | null;
  email: string | null;
}

/** Link to a page of the website. */
export interface PageLink {
  title: string;
  href: string;
}

/** Role of a member of a team. */
export type Role = "owner" | "member";

/** Team with the role of the signed-in user. */
export interface Team {
  id: string;
  name: string;
  role: Role;
}

/** Member of a team. */
export interface Member {
  userId: string;
  name: string | null;
  email: string | null;
  role: Role;
}

/** Statuses of a task in the order of the columns. */
export const STATUSES = ["todo", "doing", "done"] as const;

/** Status of a task. */
export type Status = (typeof STATUSES)[number];

/** Task of a team. */
export interface Task {
  id: string;
  number: number;
  title: string;
  description: string;
  status: Status;
  assigneeId: string | null;
  createdAt: string;
}

/** Task in a list. */
export interface TaskItem extends Task {
  fileCount: number;
}

/** Part of a task list. */
export interface TaskPage {
  items: TaskItem[];
  hasMore: boolean;
}

/** File of a task. */
export interface TaskFile {
  id: string;
  name: string;
  size: number;
}

/** New invitation to a team. */
export interface Invite {
  token: string;
}

/** Returns the text by which a member is recognized. */
export function memberName({ name, email }: Omit<Member, "userId" | "role">) {
  return name?.trim() || email || "?";
}
