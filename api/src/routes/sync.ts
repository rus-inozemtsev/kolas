/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://github.com/sinclairzx81/typebox#values
 * @see https://orm.drizzle.team/docs/transactions
 */
import { CloneType, type Static, type TSchema } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";
import { and, asc, eq, gt, gte, inArray, lt, lte } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { Elysia, t } from "elysia";
import {
  type Change,
  CHANGE_TYPES,
  CHANGED,
  MAX_CHANGES,
  NO_ACCESS,
  NOT_FOUND,
  type Row,
} from "plotno-sync/protocol";
import { answerExchange, type ServerAdapter } from "plotno-sync/server";
import {
  canAssign,
  createTask,
  deleteFiles,
  deleteTask,
  isTask,
  newTaskSchema,
  taskChangeSchema,
  taskFields,
  updateTask,
} from "../changes";
import { db, type Transaction } from "../db/client";
import {
  appliedChanges,
  deletions,
  files,
  members,
  tasks,
  teams,
} from "../db/schema";
import { isMember } from "../member";
import { lockTeam } from "../revisions";
import { deleteObjects, fileKey } from "../storage";
import { userPlugin } from "../user";

/** Period during which the service recognizes a repeated change, in milliseconds. */
const MEMORY_PERIOD = 90 * 24 * 60 * 60 * 1000;

/** Error code of a change that breaks the rules of its fields. */
const INVALID = "invalid_change";

const uuidSchema = t.String({ format: "uuid" });

const exchangeSchema = t.Object({
  account: t.String({ maxLength: 200 }),
  changes: t.Array(
    t.Object({
      id: uuidSchema,
      type: t.Union(CHANGE_TYPES.map((type) => t.Literal(type))),
      scope: uuidSchema,
      kind: t.String({ maxLength: 20 }),
      record: uuidSchema,
      fields: t.Record(t.String({ maxLength: 50 }), t.Unknown()),
      createdAt: t.Integer({ minimum: 0 }),
      base: t.Optional(t.Integer({ minimum: 0 })),
      after: t.Optional(t.Array(uuidSchema, { maxItems: MAX_CHANGES })),
    }),
    { maxItems: MAX_CHANGES },
  ),
  cursors: t.Record(uuidSchema, t.Integer({ minimum: 0 })),
});

/** Fields of a task that a device creates. */
const createdTaskSchema = CloneType(newTaskSchema);

/** Fields of a task that a device changes. */
const changedTaskSchema = CloneType(taskChangeSchema);

/** Fields of a deleted task that a device returns. */
const restoredTaskSchema = t.Composite([
  newTaskSchema,
  t.Object({
    number: t.Optional(t.Integer({ minimum: 1 })),
    createdAt: t.Optional(t.String({ maxLength: 40 })),
  }),
]);

/** Result of a change: the code of the error and the files whose contents have to be deleted. */
interface Outcome {
  error?: string;
  files?: string[];
}

/** Returns the fields of a change if they have the right form. */
function parse<T extends TSchema>(
  schema: T,
  fields: unknown,
): Static<T> | null {
  return Value.Check(schema, fields) ? fields : null;
}

/** Returns the fields without an assignee who is not in the team. */
async function checkAssignee<T extends { assigneeId?: string | null }>(
  tx: Transaction,
  teamId: string,
  fields: T,
): Promise<T> {
  return (await canAssign(tx, teamId, fields.assigneeId))
    ? fields
    : { ...fields, assigneeId: undefined };
}

/** Condition that selects the deletion of a task. */
function isDeletionOf(teamId: string, taskId: string) {
  return and(
    eq(deletions.teamId, teamId),
    eq(deletions.kind, "task"),
    eq(deletions.recordId, taskId),
  );
}

/** Tells whether a task of a team was deleted. */
async function isDeleted(
  tx: Transaction,
  teamId: string,
  taskId: string,
): Promise<boolean> {
  return (await tx.$count(deletions, isDeletionOf(teamId, taskId))) > 0;
}

/** Returns the revision of a task, or null if the task does not exist. */
async function readTaskRevision(
  tx: Transaction,
  { scope, record }: Change,
): Promise<number | null> {
  const [task] = await tx
    .select({ revision: tasks.revision })
    .from(tasks)
    .where(isTask(scope, record));
  return task?.revision ?? null;
}

/**
 * Tells whether the device knew the current state of a task when the user made a change.
 *
 * - compares the revision of the task with the revision that the device had
 * - otherwise looks for the revision among the earlier changes of the same device
 */
async function isKnownTo(
  tx: Transaction,
  { base, after }: Change,
  revision: number | null,
): Promise<boolean> {
  if (revision === null) {
    return true;
  }
  if (base === undefined) {
    return false;
  }
  if (revision <= base) {
    return true;
  }
  const isEarlier = and(
    inArray(appliedChanges.id, after ?? []),
    eq(appliedChanges.revision, revision),
  );
  return (await tx.$count(appliedChanges, isEarlier)) > 0;
}

/** Returns the number of a deleted task if its team has used the number and no task has it now. */
async function findFreeNumber(
  tx: Transaction,
  teamId: string,
  number: number,
): Promise<number | undefined> {
  const isUsed = and(eq(teams.id, teamId), gte(teams.lastTaskNumber, number));
  const isTaken = and(eq(tasks.teamId, teamId), eq(tasks.number, number));
  const isFree =
    (await tx.$count(teams, isUsed)) > 0 &&
    (await tx.$count(tasks, isTaken)) === 0;
  return isFree ? number : undefined;
}

/**
 * Returns a deleted task with the fields that the device has.
 *
 * - does nothing if the task exists in this team
 * - rejects a task that exists in another team or was not deleted in this one
 * - keeps the number and the time of creation if the device knows them
 * - removes the record of the deletion
 */
async function applyRestoration(
  tx: Transaction,
  userId: string,
  { scope: teamId, record: id, fields, createdAt: changedAt }: Change,
): Promise<Outcome> {
  const task = parse(restoredTaskSchema, fields);
  const createdAt = task?.createdAt ? Date.parse(task.createdAt) : changedAt;
  if (!task || Number.isNaN(createdAt)) {
    return { error: INVALID };
  }
  const [known] = await tx
    .select({ teamId: tasks.teamId })
    .from(tasks)
    .where(eq(tasks.id, id));
  if (known) {
    return known.teamId === teamId ? {} : { error: INVALID };
  }
  if (!(await isDeleted(tx, teamId, id))) {
    return { error: INVALID };
  }
  await tx.delete(deletions).where(isDeletionOf(teamId, id));
  await createTask(tx, {
    id,
    teamId,
    createdBy: userId,
    createdAt: new Date(Math.max(0, Math.min(createdAt, Date.now()))),
    number: task.number && (await findFreeNumber(tx, teamId, task.number)),
    fields: await checkAssignee(tx, teamId, task),
  });
  return {};
}

/**
 * Creates a task with the identifier and the time from the device.
 *
 * - changes the fields if the user has already created the task in this team
 * - rejects a task that was deleted
 */
async function applyCreation(
  tx: Transaction,
  userId: string,
  { scope: teamId, record: id, fields, createdAt }: Change,
): Promise<Outcome> {
  const task = parse(createdTaskSchema, fields);
  if (!task) {
    return { error: INVALID };
  }
  if (await isDeleted(tx, teamId, id)) {
    return { error: NOT_FOUND };
  }
  const [known] = await tx
    .select({ teamId: tasks.teamId, createdBy: tasks.createdBy })
    .from(tasks)
    .where(eq(tasks.id, id));
  if (known) {
    return known.teamId === teamId && known.createdBy === userId
      ? applyUpdate(tx, teamId, id, task)
      : { error: INVALID };
  }
  await createTask(tx, {
    id,
    teamId,
    createdBy: userId,
    createdAt: new Date(Math.min(createdAt, Date.now())),
    fields: await checkAssignee(tx, teamId, task),
  });
  return {};
}

/** Changes the fields of a task. */
async function applyUpdate(
  tx: Transaction,
  teamId: string,
  record: string,
  fields: unknown,
): Promise<Outcome> {
  const change = parse(changedTaskSchema, fields);
  if (!change) {
    return { error: INVALID };
  }
  const allowed = await checkAssignee(tx, teamId, change);
  return (await updateTask(tx, teamId, record, allowed))
    ? {}
    : { error: NOT_FOUND };
}

/** Applies a change of a task or deletes a file. A repeated deletion is not an error. */
async function applyToRecord(
  tx: Transaction,
  userId: string,
  change: Change,
): Promise<Outcome> {
  const { scope: teamId, kind, type, record } = change;
  if (type === "delete" && kind === "file") {
    return { files: await deleteFiles(tx, teamId, [record]) };
  }
  if (kind !== "task") {
    return { error: INVALID };
  }
  switch (type) {
    case "create":
      return applyCreation(tx, userId, change);
    case "update":
      return applyUpdate(tx, teamId, record, change.fields);
    case "restore":
      return applyRestoration(tx, userId, change);
    case "delete":
      return { files: (await deleteTask(tx, teamId, record)) ?? [] };
  }
}

/**
 * Applies a change once.
 *
 * - skips a change that was applied earlier
 * - rejects a deletion of a task that has a change unknown to the device
 * - applies the change and remembers it if it is accepted
 */
async function applyOnce(
  tx: Transaction,
  userId: string,
  change: Change,
): Promise<Outcome> {
  if ((await tx.$count(appliedChanges, eq(appliedChanges.id, change.id))) > 0) {
    return {};
  }
  const revision = await readTaskRevision(tx, change);
  const isKnown = await isKnownTo(tx, change, revision);
  if (change.type === "delete" && change.base !== undefined && !isKnown) {
    return { error: CHANGED };
  }
  const outcome = await applyToRecord(tx, userId, change);
  if (!outcome.error) {
    await tx.insert(appliedChanges).values({
      id: change.id,
      revision: isKnown ? await readTaskRevision(tx, change) : null,
    });
  }
  return outcome;
}

/**
 * Applies a change from a device.
 *
 * - locks the team, so that its changes go one after another
 * - checks that the user is still in the team
 * - applies the change if it was not applied earlier
 * - deletes the contents of the deleted files
 */
async function apply(userId: string, change: Change): Promise<string | null> {
  const teamId = change.scope;
  const outcome = await db.transaction(async (tx): Promise<Outcome> => {
    const isAvailable =
      (await lockTeam(tx, teamId)) &&
      (await tx.$count(members, isMember(teamId, userId))) > 0;
    if (!isAvailable) {
      return { error: NO_ACCESS };
    }
    return applyOnce(tx, userId, change);
  });
  const keys = outcome.files?.map((id) => fileKey(teamId, id)) ?? [];
  await deleteObjects(keys);
  return outcome.error ?? null;
}

/** Condition that selects the rows of a team between two revisions. */
function isBetween(
  table: { teamId: AnyPgColumn; revision: AnyPgColumn },
  teamId: string,
  after: number,
  upTo: number,
) {
  return and(
    eq(table.teamId, teamId),
    gt(table.revision, after),
    lte(table.revision, upTo),
  );
}

/**
 * Returns the changed rows of a team.
 *
 * - reads each kind of the rows and the deletions
 * - puts them in the order of the revisions and cuts them to the limit
 */
async function readRows(
  teamId: string,
  after: number,
  upTo: number,
  limit: number,
): Promise<Row[]> {
  const parts = await Promise.all([
    db
      .select({
        id: teams.id,
        revision: teams.revision,
        name: teams.name,
        createdAt: teams.createdAt,
      })
      .from(teams)
      .where(and(eq(teams.id, teamId), gt(teams.revision, after)))
      .then((rows) => describe("team", rows)),
    db
      .select({
        id: members.userId,
        revision: members.revision,
        name: members.name,
        email: members.email,
        role: members.role,
        createdAt: members.createdAt,
      })
      .from(members)
      .where(isBetween(members, teamId, after, upTo))
      .orderBy(asc(members.revision))
      .limit(limit)
      .then((rows) => describe("member", rows)),
    db
      .select(taskFields)
      .from(tasks)
      .where(isBetween(tasks, teamId, after, upTo))
      .orderBy(asc(tasks.revision))
      .limit(limit)
      .then((rows) => describe("task", rows)),
    db
      .select({
        id: files.id,
        revision: files.revision,
        taskId: files.taskId,
        name: files.name,
        size: files.size,
        createdAt: files.createdAt,
      })
      .from(files)
      .where(isBetween(files, teamId, after, upTo))
      .orderBy(asc(files.revision))
      .limit(limit)
      .then((rows) => describe("file", rows)),
    after === 0
      ? []
      : db
          .select({
            kind: deletions.kind,
            id: deletions.recordId,
            revision: deletions.revision,
          })
          .from(deletions)
          .where(isBetween(deletions, teamId, after, upTo))
          .orderBy(asc(deletions.revision))
          .limit(limit)
          .then((rows) => rows.map((row): Row => ({ ...row, fields: null }))),
  ]);
  return parts
    .flat()
    .sort((a, b) => a.revision - b.revision)
    .slice(0, limit);
}

/** Turns rows of the database into rows for the devices. */
function describe(
  kind: string,
  rows: { id: string; revision: number }[],
): Row[] {
  return rows.map(({ id, revision, ...fields }) => ({
    kind,
    id,
    revision,
    fields,
  }));
}

/** Access of the devices to the teams. A team is a scope. */
const adapter: ServerAdapter<string> = {
  listScopes: async (userId) =>
    (
      await db
        .select({ id: members.teamId })
        .from(members)
        .where(eq(members.userId, userId))
    ).map(({ id }) => id),
  apply,
  readRevision: async (teamId) => {
    const [team] = await db
      .select({ last: teams.lastRevision })
      .from(teams)
      .where(eq(teams.id, teamId));
    return team?.last ?? null;
  },
  readRows,
};

/** Forgets the changes that no device repeats any more. */
export async function forgetChanges(): Promise<void> {
  await db
    .delete(appliedChanges)
    .where(lt(appliedChanges.createdAt, new Date(Date.now() - MEMORY_PERIOD)));
}

/** Route by which the devices exchange their changes with the service. */
export const syncRoutes = new Elysia()
  .use(userPlugin)
  .post(
    "/sync",
    ({ userId, body, status }) =>
      body.account === userId
        ? answerExchange(adapter, userId, body)
        : status(409, { error: "account_changed" }),
    { signedIn: true, body: exchangeSchema },
  );
