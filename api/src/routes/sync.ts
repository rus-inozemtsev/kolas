/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://github.com/sinclairzx81/typebox#values
 * @see https://orm.drizzle.team/docs/transactions
 */
import type { Static, TSchema } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";
import { and, asc, eq, gt, lt, lte } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { Elysia, t } from "elysia";
import {
  type Change,
  CHANGE_TYPES,
  MAX_CHANGES,
  NO_ACCESS,
  type Row,
} from "plotno-sync/protocol";
import { answerExchange, type ServerAdapter } from "plotno-sync/server";
import {
  canAssign,
  createTask,
  deleteFiles,
  deleteTask,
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

/** Error code of a change of a record that does not exist. */
const NOT_FOUND = "not_found";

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
    }),
    { maxItems: MAX_CHANGES },
  ),
  cursors: t.Record(uuidSchema, t.Integer({ minimum: 0 })),
});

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

/** Tells whether a task of a team was deleted. */
async function isDeleted(
  tx: Transaction,
  teamId: string,
  taskId: string,
): Promise<boolean> {
  const isRecord = and(
    eq(deletions.teamId, teamId),
    eq(deletions.kind, "task"),
    eq(deletions.recordId, taskId),
  );
  return (await tx.$count(deletions, isRecord)) > 0;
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
  const task = parse(newTaskSchema, fields);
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
  const change = parse(taskChangeSchema, fields);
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
    case "delete":
      return { files: (await deleteTask(tx, teamId, record)) ?? [] };
  }
}

/**
 * Applies a change from a device.
 *
 * - locks the team, so that its changes go one after another
 * - checks that the user is still in the team
 * - skips a change that was applied earlier
 * - applies the change and deletes the contents of the deleted files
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
    const added = await tx
      .insert(appliedChanges)
      .values({ id: change.id })
      .onConflictDoNothing()
      .returning({ id: appliedChanges.id });
    return added.length > 0 ? applyToRecord(tx, userId, change) : {};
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
