import { readRecords, type State } from "plotno-sync/state";
import type { Member, Team } from "./types";

/** Name of the database on the device. The Mac app uses the same one. */
export const DATABASE_NAME = "kolas";

/** Address of the exchange with the service. */
export const EXCHANGE_PATH = "/api/sync";

/** Kinds of the records. A team is also the scope of its records. */
export const KINDS = {
  team: "team",
  member: "member",
  task: "task",
  file: "file",
} as const;

/** Data on the device from which the records are read. */
export type LocalState = Pick<State<unknown>, "scopes" | "queue">;

/** Compares two records by the time of their creation. */
export function byCreation<T extends { id: string; createdAt: string }>(
  a: T,
  b: T,
): number {
  return a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);
}

/** Returns the records of one kind in a team. */
export function readKind<T>(
  state: LocalState,
  teamId: string,
  kind: keyof typeof KINDS,
): (T & { id: string })[] {
  return readRecords(state, teamId, kind) as unknown as (T & { id: string })[];
}

/** Returns the members of a team in the order in which they joined it. */
export function readMembers(state: LocalState, teamId: string): Member[] {
  return readKind<Omit<Member, "userId">>(state, teamId, "member")
    .sort(byCreation)
    .map(({ id, ...member }) => ({ ...member, userId: id }));
}

/** Returns the teams of a user in the order of their creation. */
export function readTeams(state: LocalState, accountId: string): Team[] {
  return [...state.scopes.keys()]
    .flatMap((teamId) => {
      const team = readKind<Team>(state, teamId, "team").at(0);
      const me = readKind<Member>(state, teamId, "member").find(
        ({ id }) => id === accountId,
      );
      return team ? [{ ...team, role: me?.role ?? "member" }] : [];
    })
    .sort(byCreation);
}
