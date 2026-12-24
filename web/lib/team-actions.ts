import { navigate } from "@/lib/address";
import { ApiError, send } from "@/lib/api";
import { errorText, type ErrorTexts } from "@/lib/error-text";
import { APP_PATH, boardPath, invitePath } from "@/lib/paths";
import { siteUrl } from "@/lib/platform";
import type { Invite, Team } from "@/lib/types";
import { workspace } from "@/lib/workspace";

/** Result of an action: the text of the error, or the value for the form. */
export interface ActionState {
  error?: string;
  value?: string;
}

/** Returns the path of a team in the API. */
function teamApi(teamId: string): string {
  return `/api/teams/${encodeURIComponent(teamId)}`;
}

/**
 * Sends a change of a team to the service.
 *
 * - receives the result of the change with an exchange
 * - returns the data, or the text of the error
 */
async function change<T>(
  texts: ErrorTexts,
  method: string,
  path: string,
  body?: unknown,
): Promise<{ data?: T; error?: string }> {
  try {
    const { data } = await send<T>(method, path, body);
    await workspace().exchange();
    return { data };
  } catch (error) {
    const code = error instanceof ApiError ? error.code : "internal";
    return { error: errorText(texts, code) };
  }
}

/** Creates a team and opens its board. */
export async function createTeam(
  texts: ErrorTexts,
  form: FormData,
): Promise<ActionState> {
  const name = form.get("name");
  const { data, error } = await change<Team>(texts, "POST", "/api/teams", {
    name,
  });
  if (data) {
    navigate(boardPath(data.id));
  }
  return { error };
}

/** Renames a team. */
export async function renameTeam(
  texts: ErrorTexts,
  teamId: string,
  form: FormData,
): Promise<ActionState> {
  const name = form.get("name");
  const { error } = await change(texts, "PATCH", teamApi(teamId), { name });
  return { error };
}

/** Deletes a team with its tasks and files, and opens another team. */
export async function deleteTeam(
  texts: ErrorTexts,
  teamId: string,
): Promise<ActionState> {
  const { error } = await change(texts, "DELETE", teamApi(teamId));
  if (!error) {
    navigate(APP_PATH, true);
  }
  return { error };
}

/** Removes a member from a team. */
export async function removeMember(
  texts: ErrorTexts,
  teamId: string,
  userId: string,
): Promise<ActionState> {
  const path = `${teamApi(teamId)}/members/${encodeURIComponent(userId)}`;
  const { error } = await change(texts, "DELETE", path);
  return { error };
}

/** Removes the user from a team and opens another one. */
export async function leaveTeam(
  texts: ErrorTexts,
  teamId: string,
  accountId: string,
): Promise<ActionState> {
  const { error } = await removeMember(texts, teamId, accountId);
  if (!error) {
    navigate(APP_PATH, true);
  }
  return { error };
}

/** Creates an invitation and returns its link. */
export async function createInvite(
  texts: ErrorTexts,
  teamId: string,
): Promise<ActionState> {
  const path = `${teamApi(teamId)}/invite`;
  const { data, error } = await change<Invite>(texts, "POST", path);
  return data ? { value: siteUrl(invitePath(data.token)) } : { error };
}

/** Revokes the invitation of a team. */
export async function revokeInvite(
  texts: ErrorTexts,
  teamId: string,
): Promise<ActionState> {
  const path = `${teamApi(teamId)}/invite`;
  const { error } = await change(texts, "DELETE", path);
  return { error };
}

/** Adds the user to the team of an invitation and opens its board. The invitation is a page of its own, so the working part starts again. */
export async function joinTeam(
  texts: ErrorTexts,
  token: string,
): Promise<ActionState> {
  const path = `/api/invites/${encodeURIComponent(token)}`;
  const { data, error } = await change<Team>(texts, "POST", path);
  if (data) {
    window.location.assign(boardPath(data.id));
  }
  return { error };
}
