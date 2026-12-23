/**
 * @see https://elysiajs.com/patterns/macro.html
 */
import { and, eq } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db } from "./db/client";
import { members } from "./db/schema";
import { findUser } from "./user";

const idSchema = t.String({ format: "uuid" });

/** Path parameters of the routes of a team. */
export const teamParams = t.Object({ teamId: idSchema });

/** Path parameters of the routes of a task. */
export const taskParams = t.Object({ teamId: idSchema, taskId: idSchema });

/** Condition that selects a member of a team. */
export function isMember(teamId: string, userId: string) {
  return and(eq(members.teamId, teamId), eq(members.userId, userId));
}

/**
 * Plugin that opens the routes of a team only to its members.
 *
 * - rejects requests without a user
 * - answers that the team does not exist if the user is not in it
 * - rejects members without the required role
 * - gives the route the user and the role
 */
export const memberPlugin = new Elysia({ name: "member" }).macro({
  memberOnly: (required: "member" | "owner") => ({
    async resolve({ request, params, status }) {
      const user = await findUser(request);
      if (!user) {
        return status(401, { error: "unauthorized" });
      }
      const { teamId } = params as { teamId: string };
      const [member] = await db
        .select({ role: members.role })
        .from(members)
        .where(isMember(teamId, user.id));
      if (!member) {
        return status(404, { error: "team_not_found" });
      }
      if (required === "owner" && member.role !== "owner") {
        return status(403, { error: "owner_only" });
      }
      return { user, userId: user.id, role: member.role };
    },
  }),
});
