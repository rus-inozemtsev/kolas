/**
 * @see https://orm.drizzle.team/docs/insert#on-conflict-do-update
 */
import { eq, sql } from "drizzle-orm";
import type { Transaction } from "./db/client";
import { deletions, type recordKind, teams } from "./db/schema";

/** Kind of the rows that the devices copy. */
export type RecordKind = (typeof recordKind.enumValues)[number];

/** Locks a team until the end of the transaction and tells whether it exists. */
export async function lockTeam(
  tx: Transaction,
  teamId: string,
): Promise<boolean> {
  const rows = await tx
    .select({ id: teams.id })
    .from(teams)
    .where(eq(teams.id, teamId))
    .for("update");
  return rows.length > 0;
}

/**
 * Takes the next numbers of the changes of a team.
 *
 * - moves the counter of the team, which also locks the team
 * - returns the first of the taken numbers
 */
export async function takeRevisions(
  tx: Transaction,
  teamId: string,
  count = 1,
): Promise<number> {
  const [{ last }] = await tx
    .update(teams)
    .set({ lastRevision: sql`${teams.lastRevision} + ${count}` })
    .where(eq(teams.id, teamId))
    .returning({ last: teams.lastRevision });
  return last - count + 1;
}

/** Records the deletion of rows, so that the devices remove their copies. */
export async function recordDeletions(
  tx: Transaction,
  teamId: string,
  kind: RecordKind,
  ids: string[],
): Promise<void> {
  if (ids.length === 0) {
    return;
  }
  const first = await takeRevisions(tx, teamId, ids.length);
  await tx
    .insert(deletions)
    .values(
      ids.map((recordId, index) => ({
        teamId,
        kind,
        recordId,
        revision: first + index,
      })),
    )
    .onConflictDoUpdate({
      target: [deletions.teamId, deletions.kind, deletions.recordId],
      set: { revision: sql`excluded.revision` },
    });
}
