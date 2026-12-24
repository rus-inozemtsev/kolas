/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://orm.drizzle.team/docs/transactions
 */
import { and, asc, eq } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db } from "../db/client";
import { files, members, tasks, teams } from "../db/schema";
import { isMember, memberPlugin, teamParams } from "../member";
import { deleteObjects, fileKey } from "../storage";
import { loadProfile, userPlugin } from "../user";

const nameSchema = t.String({ minLength: 1, maxLength: 100, pattern: "\\S" });

/** Routes of the teams and their members. */
export const teamRoutes = new Elysia({ prefix: "/teams" })
  .use(userPlugin)
  .use(memberPlugin)
  .get(
    "/",
    ({ userId }) =>
      db
        .select({ id: teams.id, name: teams.name, role: members.role })
        .from(teams)
        .innerJoin(members, eq(members.teamId, teams.id))
        .where(eq(members.userId, userId))
        .orderBy(asc(teams.createdAt), asc(teams.id)),
    { signedIn: true },
  )
  .post(
    "/",
    async ({ user, body, status }) => {
      const { id: userId, name, email } = await loadProfile(user);
      return db.transaction(async (tx) => {
        const [team] = await tx
          .insert(teams)
          .values({ name: body.name.trim() })
          .returning({ id: teams.id, name: teams.name });
        await tx
          .insert(members)
          .values({ teamId: team.id, userId, name, email, role: "owner" });
        return status(201, { ...team, role: "owner" as const });
      });
    },
    { signedIn: true, body: t.Object({ name: nameSchema }) },
  )
  .patch(
    "/:teamId",
    async ({ params, body }) => {
      const [team] = await db
        .update(teams)
        .set({ name: body.name.trim() })
        .where(eq(teams.id, params.teamId))
        .returning({ id: teams.id, name: teams.name });
      return team;
    },
    {
      params: teamParams,
      memberOnly: "owner",
      body: t.Object({ name: nameSchema }),
    },
  )
  .delete(
    "/:teamId",
    async ({ params: { teamId }, status }) => {
      const removed = await db.transaction(async (tx) => {
        await tx
          .select({ id: teams.id })
          .from(teams)
          .where(eq(teams.id, teamId))
          .for("update");
        await tx
          .select({ id: tasks.id })
          .from(tasks)
          .where(eq(tasks.teamId, teamId))
          .for("update");
        const rows = await tx
          .delete(files)
          .where(eq(files.teamId, teamId))
          .returning({ id: files.id });
        await tx.delete(tasks).where(eq(tasks.teamId, teamId));
        await tx.delete(teams).where(eq(teams.id, teamId));
        return rows;
      });
      await deleteObjects(removed.map(({ id }) => fileKey(teamId, id)));
      return status(204);
    },
    { params: teamParams, memberOnly: "owner" },
  )
  .get(
    "/:teamId/members",
    ({ params }) =>
      db
        .select({
          userId: members.userId,
          name: members.name,
          email: members.email,
          role: members.role,
        })
        .from(members)
        .where(eq(members.teamId, params.teamId))
        .orderBy(asc(members.createdAt), asc(members.userId)),
    { params: teamParams, memberOnly: "member" },
  )
  .delete(
    "/:teamId/members/:userId",
    ({ params: { teamId, userId: removedId }, userId, role, status }) => {
      if (role !== "owner" && removedId !== userId) {
        return status(403, { error: "owner_only" });
      }
      return db.transaction(async (tx) => {
        const [removed] = await tx
          .select({ role: members.role })
          .from(members)
          .where(isMember(teamId, removedId))
          .for("update");
        if (!removed) {
          return status(404, { error: "member_not_found" });
        }
        if (removed.role === "owner") {
          return status(409, { error: "owner_stays" });
        }
        await tx
          .update(tasks)
          .set({ assigneeId: null })
          .where(
            and(eq(tasks.teamId, teamId), eq(tasks.assigneeId, removedId)),
          );
        await tx.delete(members).where(isMember(teamId, removedId));
        return status(204);
      });
    },
    {
      params: t.Object({
        teamId: teamParams.properties.teamId,
        userId: t.String({ minLength: 1, maxLength: 200 }),
      }),
      memberOnly: "member",
    },
  );
