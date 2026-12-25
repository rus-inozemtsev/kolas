/**
 * @see https://orm.drizzle.team/docs/transactions
 * @see https://elysiajs.com/essential/validation.html
 */
import { and, eq, inArray, sql } from "drizzle-orm";
import { t } from "elysia";
import type { Transaction } from "./db/client";
import { files, members, tasks, teams } from "./db/schema";
import { isMember } from "./member";
import { recordDeletions, takeRevisions } from "./revisions";

/** Fields of a task that the API returns. */
export const taskFields = {
  id: tasks.id,
  number: tasks.number,
  title: tasks.title,
  description: tasks.description,
  status: tasks.status,
  assigneeId: tasks.assigneeId,
  createdAt: tasks.createdAt,
  revision: tasks.revision,
};

export const statusSchema = t.Union([
  t.Literal("todo"),
  t.Literal("doing"),
  t.Literal("done"),
]);

/** Fields of a task that the user sets. */
const editable = {
  title: t.String({ minLength: 1, maxLength: 500, pattern: "\\S" }),
  description: t.String({ maxLength: 20_000 }),
  status: statusSchema,
  assigneeId: t.Nullable(t.String({ minLength: 1, maxLength: 200 })),
};

export const newTaskSchema = t.Object({
  title: editable.title,
  description: t.Optional(editable.description),
  status: t.Optional(editable.status),
  assigneeId: t.Optional(editable.assigneeId),
});

export const taskChangeSchema = t.Partial(t.Object(editable), {
  minProperties: 1,
});

/** Condition that selects a task of a team. */
export function isTask(teamId: string, id: string) {
  return and(eq(tasks.teamId, teamId), eq(tasks.id, id));
}

/** Checks that a task can be assigned to a user. */
export async function canAssign(
  tx: Transaction,
  teamId: string,
  userId: string | null | undefined,
): Promise<boolean> {
  return !userId || (await tx.$count(members, isMember(teamId, userId))) > 0;
}

/** Task that a user creates. */
interface NewTask {
  teamId: string;
  createdBy: string;
  fields: typeof newTaskSchema.static;
  /** Identifier and time that the device has set. */
  id?: string;
  createdAt?: Date;
  /** Number that the task had before its deletion. */
  number?: number;
}

/** Takes the next number of the tasks of a team. */
async function takeTaskNumber(
  tx: Transaction,
  teamId: string,
): Promise<number> {
  const [{ number }] = await tx
    .update(teams)
    .set({ lastTaskNumber: sql`${teams.lastTaskNumber} + 1` })
    .where(eq(teams.id, teamId))
    .returning({ number: teams.lastTaskNumber });
  return number;
}

/** Creates a task with the given number or with the next number of its team. */
export async function createTask(
  tx: Transaction,
  { teamId, createdBy, fields, id, createdAt, number }: NewTask,
) {
  const revision = await takeRevisions(tx, teamId);
  const { title, description, status, assigneeId } = fields;
  const [task] = await tx
    .insert(tasks)
    .values({
      id,
      createdAt,
      title: title.trim(),
      description,
      status,
      assigneeId,
      teamId,
      number: number ?? (await takeTaskNumber(tx, teamId)),
      createdBy,
      revision,
    })
    .returning(taskFields);
  return task;
}

/** Changes the given fields of a task. Returns nothing if the task does not exist. */
export async function updateTask(
  tx: Transaction,
  teamId: string,
  taskId: string,
  { title, description, status, assigneeId }: typeof taskChangeSchema.static,
) {
  const revision = await takeRevisions(tx, teamId);
  const [task] = await tx
    .update(tasks)
    .set({ title: title?.trim(), description, status, assigneeId, revision })
    .where(isTask(teamId, taskId))
    .returning(taskFields);
  return task;
}

/**
 * Deletes files of a team.
 *
 * - deletes the files with the given identifiers and records their deletion
 * - returns the identifiers of the deleted files, so that the caller can delete the contents
 */
export async function deleteFiles(
  tx: Transaction,
  teamId: string,
  ids: string[],
): Promise<string[]> {
  if (ids.length === 0) {
    return [];
  }
  const rows = await tx
    .delete(files)
    .where(and(eq(files.teamId, teamId), inArray(files.id, ids)))
    .returning({ id: files.id });
  const deleted = rows.map(({ id }) => id);
  await recordDeletions(tx, teamId, "file", deleted);
  return deleted;
}

/**
 * Deletes a task with its files.
 *
 * - returns null if the task does not exist
 * - otherwise returns the identifiers of the deleted files
 */
export async function deleteTask(
  tx: Transaction,
  teamId: string,
  taskId: string,
): Promise<string[] | null> {
  const [task] = await tx
    .select({ id: tasks.id })
    .from(tasks)
    .where(isTask(teamId, taskId));
  if (!task) {
    return null;
  }
  const rows = await tx
    .select({ id: files.id })
    .from(files)
    .where(eq(files.taskId, taskId));
  const deleted = await deleteFiles(
    tx,
    teamId,
    rows.map(({ id }) => id),
  );
  await tx.delete(tasks).where(isTask(teamId, taskId));
  await recordDeletions(tx, teamId, "task", [taskId]);
  return deleted;
}
