/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://orm.drizzle.team/docs/transactions
 * @see https://www.postgresql.org/docs/current/functions-matching.html#FUNCTIONS-LIKE
 */
import { and, desc, eq, ilike, or, type SQL, sql } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db } from "../db/client";
import { files, members, tasks, teams } from "../db/schema";
import { isMember, memberPlugin, taskParams, teamParams } from "../member";
import { deleteObjects, fileKey } from "../storage";

/** Number of tasks on one page of the list if the request does not set it. */
const PAGE_SIZE = 50;

/** Largest number of tasks on one page of the list. */
const MAX_PAGE_SIZE = 1000;

/** Fields of a task that the API returns. */
const fields = {
  id: tasks.id,
  number: tasks.number,
  title: tasks.title,
  description: tasks.description,
  status: tasks.status,
  assigneeId: tasks.assigneeId,
  createdAt: tasks.createdAt,
};

const titleSchema = t.String({ minLength: 1, maxLength: 500, pattern: "\\S" });
const descriptionSchema = t.String({ maxLength: 20_000 });
const statusSchema = t.Union([
  t.Literal("todo"),
  t.Literal("doing"),
  t.Literal("done"),
]);
const assigneeSchema = t.Nullable(t.String({ minLength: 1, maxLength: 200 }));

/** Condition that selects a task of a team. */
export function isTask(teamId: string, id: string) {
  return and(eq(tasks.teamId, teamId), eq(tasks.id, id));
}

/** Checks that a task can be assigned to a user. */
async function canAssign(
  teamId: string,
  userId: string | null | undefined,
): Promise<boolean> {
  if (!userId) {
    return true;
  }
  return (await db.$count(members, isMember(teamId, userId))) > 0;
}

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
            ...fields,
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
    async ({ params: { teamId }, userId, body, status }) => {
      if (!(await canAssign(teamId, body.assigneeId))) {
        return status(422, { error: "assignee_not_found" });
      }
      return db.transaction(async (tx) => {
        const [team] = await tx
          .update(teams)
          .set({ lastTaskNumber: sql`${teams.lastTaskNumber} + 1` })
          .where(eq(teams.id, teamId))
          .returning({ number: teams.lastTaskNumber });
        if (!team) {
          return status(404, { error: "team_not_found" });
        }
        const [task] = await tx
          .insert(tasks)
          .values({
            ...body,
            title: body.title.trim(),
            teamId,
            number: team.number,
            createdBy: userId,
          })
          .returning(fields);
        return status(201, task);
      });
    },
    {
      params: teamParams,
      memberOnly: "member",
      body: t.Object({
        title: titleSchema,
        description: t.Optional(descriptionSchema),
        status: t.Optional(statusSchema),
        assigneeId: t.Optional(assigneeSchema),
      }),
    },
  )
  .get(
    "/:taskId",
    async ({ params: { teamId, taskId }, status }) => {
      const [task] = await db
        .select(fields)
        .from(tasks)
        .where(isTask(teamId, taskId));
      return task ?? status(404, { error: "task_not_found" });
    },
    { params: taskParams, memberOnly: "member" },
  )
  .patch(
    "/:taskId",
    async ({ params: { teamId, taskId }, body, status }) => {
      if (!(await canAssign(teamId, body.assigneeId))) {
        return status(422, { error: "assignee_not_found" });
      }
      const [task] = await db
        .update(tasks)
        .set({ ...body, title: body.title?.trim() })
        .where(isTask(teamId, taskId))
        .returning(fields);
      return task ?? status(404, { error: "task_not_found" });
    },
    {
      params: taskParams,
      memberOnly: "member",
      body: t.Partial(
        t.Object({
          title: titleSchema,
          description: descriptionSchema,
          status: statusSchema,
          assigneeId: assigneeSchema,
        }),
        { minProperties: 1 },
      ),
    },
  )
  .delete(
    "/:taskId",
    async ({ params: { teamId, taskId }, status }) => {
      const removed = await db.transaction(async (tx) => {
        const [task] = await tx
          .select({ id: tasks.id })
          .from(tasks)
          .where(isTask(teamId, taskId))
          .for("update");
        if (!task) {
          return null;
        }
        const rows = await tx
          .delete(files)
          .where(eq(files.taskId, taskId))
          .returning({ id: files.id });
        await tx.delete(tasks).where(isTask(teamId, taskId));
        return rows;
      });
      if (!removed) {
        return status(404, { error: "task_not_found" });
      }
      await deleteObjects(removed.map(({ id }) => fileKey(teamId, id)));
      return status(204);
    },
    { params: taskParams, memberOnly: "member" },
  );
