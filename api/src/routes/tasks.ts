/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://orm.drizzle.team/docs/transactions
 * @see https://www.postgresql.org/docs/current/functions-matching.html#FUNCTIONS-LIKE
 */
import { and, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { Elysia, t } from "elysia";
import {
  canAssign,
  createTask,
  deleteTask,
  isTask,
  newTaskSchema,
  statusSchema,
  taskChangeSchema,
  taskFields,
  updateTask,
} from "../changes";
import { db } from "../db/client";
import { files, tasks } from "../db/schema";
import { memberPlugin, taskParams, teamParams } from "../member";
import { lockTeam } from "../revisions";
import { deleteObjects, fileKey } from "../storage";

/** Number of tasks on one page of the list if the request does not set it. */
const PAGE_SIZE = 50;

/** Largest number of tasks on one page of the list. */
const MAX_PAGE_SIZE = 1000;

/**
 * Builds the conditions of a search.
 *
 * - splits the query into words
 * - requires each word in the title or in the description
 */
function matchWords(query: string): (SQL | undefined)[] {
  return query
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      const pattern = `%${word.replace(/[\\%_]/g, "\\$&")}%`;
      return or(ilike(tasks.title, pattern), ilike(tasks.description, pattern));
    });
}

/** Routes of the tasks of a team. */
export const taskRoutes = new Elysia({ prefix: "/teams/:teamId/tasks" })
  .use(memberPlugin)
  .get(
    "/",
    async ({ params, query }) => {
      const { status, assignee, q = "", limit = PAGE_SIZE } = query;
      const condition = and(
        eq(tasks.teamId, params.teamId),
        status && eq(tasks.status, status),
        assignee ? eq(tasks.assigneeId, assignee) : undefined,
        ...matchWords(q),
      );
      const [rows, total] = await Promise.all([
        db
          .select({
            ...taskFields,
            fileCount: db.$count(files, eq(files.taskId, tasks.id)),
          })
          .from(tasks)
          .where(condition)
          .orderBy(desc(tasks.number))
          .limit(limit + 1)
          .offset(query.offset ?? 0),
        db.$count(tasks, condition),
      ]);
      return {
        items: rows.slice(0, limit),
        hasMore: rows.length > limit,
        total,
      };
    },
    {
      params: teamParams,
      memberOnly: "member",
      query: t.Object({
        status: t.Optional(statusSchema),
        assignee: t.Optional(t.String({ maxLength: 200 })),
        q: t.Optional(t.String({ maxLength: 200 })),
        offset: t.Optional(t.Integer({ minimum: 0 })),
        limit: t.Optional(t.Integer({ minimum: 1, maximum: MAX_PAGE_SIZE })),
      }),
    },
  )
  .get(
    "/count",
    async ({ params: { teamId }, userId }) => {
      const isInTeam = eq(tasks.teamId, teamId);
      const [all, mine] = await Promise.all([
        db.$count(tasks, isInTeam),
        db.$count(tasks, and(isInTeam, eq(tasks.assigneeId, userId))),
      ]);
      return { all, mine };
    },
    { params: teamParams, memberOnly: "member" },
  )
  .post(
    "/",
    ({ params: { teamId }, userId, body, status }) =>
      db.transaction(async (tx) => {
        if (!(await lockTeam(tx, teamId))) {
          return status(404, { error: "team_not_found" });
        }
        if (!(await canAssign(tx, teamId, body.assigneeId))) {
          return status(422, { error: "assignee_not_found" });
        }
        const task = await createTask(tx, {
          teamId,
          createdBy: userId,
          fields: body,
        });
        return status(201, task);
      }),
    { params: teamParams, memberOnly: "member", body: newTaskSchema },
  )
  .get(
    "/:taskId",
    async ({ params: { teamId, taskId }, status }) => {
      const [task] = await db
        .select(taskFields)
        .from(tasks)
        .where(isTask(teamId, taskId));
      return task ?? status(404, { error: "task_not_found" });
    },
    { params: taskParams, memberOnly: "member" },
  )
  .patch(
    "/:taskId",
    ({ params: { teamId, taskId }, body, status }) =>
      db.transaction(async (tx) => {
        await lockTeam(tx, teamId);
        if (!(await canAssign(tx, teamId, body.assigneeId))) {
          return status(422, { error: "assignee_not_found" });
        }
        return (
          (await updateTask(tx, teamId, taskId, body)) ??
          status(404, { error: "task_not_found" })
        );
      }),
    { params: taskParams, memberOnly: "member", body: taskChangeSchema },
  )
  .delete(
    "/:taskId",
    async ({ params: { teamId, taskId }, status }) => {
      const removed = await db.transaction(async (tx) => {
        await lockTeam(tx, teamId);
        return deleteTask(tx, teamId, taskId);
      });
      if (!removed) {
        return status(404, { error: "task_not_found" });
      }
      await deleteObjects(removed.map((id) => fileKey(teamId, id)));
      return status(204);
    },
    { params: taskParams, memberOnly: "member" },
  );
