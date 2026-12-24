/**
 * @see https://elysiajs.com/essential/validation.html
 * @see https://orm.drizzle.team/docs/insert#on-conflict-do-update
 * @see https://bun.sh/docs/runtime/hashing#bun-cryptohasher
 */
import { and, eq, gt } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db } from "../db/client";
import { invites, members, teams } from "../db/schema";
import { memberPlugin, teamParams } from "../member";
import { takeRevisions } from "../revisions";
import { loadProfile, userPlugin } from "../user";

/** Period during which an invitation link works, in milliseconds. */
const INVITE_LIFETIME = 7 * 24 * 60 * 60 * 1000;

/** Number of random bytes in the token of an invitation. */
const TOKEN_SIZE = 32;

const tokenParams = t.Object({
  token: t.String({ minLength: 1, maxLength: 100 }),
});

/** Returns the hash under which a token is stored. */
function hashToken(token: string): string {
  return new Bun.CryptoHasher("sha256").update(token).digest("hex");
}

/** Finds the team to which a valid invitation leads. */
async function findInvitedTeam(token: string) {
  const [team] = await db
    .select({ id: teams.id, name: teams.name })
    .from(invites)
    .innerJoin(teams, eq(teams.id, invites.teamId))
    .where(
      and(
        eq(invites.tokenHash, hashToken(token)),
        gt(invites.expiresAt, new Date()),
      ),
    );
  return team;
}

/** Routes of the invitations to teams. */
export const inviteRoutes = new Elysia()
  .use(userPlugin)
  .use(memberPlugin)
  .post(
    "/teams/:teamId/invite",
    async ({ params: { teamId }, status }) => {
      const token = Buffer.from(
        crypto.getRandomValues(new Uint8Array(TOKEN_SIZE)),
      ).toString("base64url");
      const invite = {
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + INVITE_LIFETIME),
      };
      await db
        .insert(invites)
        .values({ teamId, ...invite })
        .onConflictDoUpdate({ target: invites.teamId, set: invite });
      return status(201, { token, expiresAt: invite.expiresAt });
    },
    { params: teamParams, memberOnly: "owner" },
  )
  .delete(
    "/teams/:teamId/invite",
    async ({ params, status }) => {
      await db.delete(invites).where(eq(invites.teamId, params.teamId));
      return status(204);
    },
    { params: teamParams, memberOnly: "owner" },
  )
  .get(
    "/invites/:token",
    async ({ params, status }) => {
      const team = await findInvitedTeam(params.token);
      return team
        ? { name: team.name }
        : status(404, { error: "invite_not_found" });
    },
    { signedIn: true, params: tokenParams },
  )
  .post(
    "/invites/:token",
    async ({ user, params, status }) => {
      const team = await findInvitedTeam(params.token);
      if (!team) {
        return status(404, { error: "invite_not_found" });
      }
      const { id: userId, name, email } = await loadProfile(user);
      await db.transaction(async (tx) => {
        const revision = await takeRevisions(tx, team.id);
        await tx
          .insert(members)
          .values({
            teamId: team.id,
            userId,
            name,
            email,
            role: "member",
            revision,
          })
          .onConflictDoNothing();
      });
      return team;
    },
    { signedIn: true, params: tokenParams },
  );
