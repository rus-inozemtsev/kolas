/**
 * @see https://nextjs.org/docs/app/guides/server-actions
 * @see https://nextjs.org/docs/app/api-reference/functions/refresh
 * @see https://nextjs.org/docs/app/api-reference/functions/cookies
 */
"use server";

import { LANGUAGE_COOKIE, THEME_COOKIE } from "@/lib/cookie-names";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { publicUrl } from "@/lib/env";
import { errorText } from "@/lib/error-text";
import { isLocale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { APP_PATH, boardPath, invitePath } from "@/lib/paths";
import { isTheme, languageCookie, preferenceCookie } from "@/lib/preferences";
import { callApi } from "@/lib/server-api";
import { getLocale } from "@/lib/session";
import { toLine } from "@/lib/text";
import type { Invite, Status, Task, Team } from "@/lib/types";

/** Result of an action: the text of the error, or the value for the form. */
export interface ActionState {
  error?: string;
  value?: string;
}

/** Fields of a task that the user changes. */
export type TaskChange = Partial<
  Pick<Task, "title" | "description" | "status" | "assigneeId">
>;

/** Returns the path of a team in the API. */
function teamApi(teamId: string): string {
  return `/api/teams/${encodeURIComponent(teamId)}`;
}

/**
 * Sends a change to the API.
 *
 * - opens the sign-in page if the session has ended
 * - returns the data, or the text of the error in the language of the user
 */
async function change<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<{ data: T | null; error?: string }> {
  const describe = async (code: string) =>
    errorText(messages[await getLocale()].app, code);
  try {
    const { status, data, error } = await callApi<T>(method, path, body);
    if (status !== 401) {
      return { data, error: error && (await describe(error)) };
    }
  } catch (error) {
    console.error(error);
    return { data: null, error: await describe("internal") };
  }
  redirect(APP_PATH);
}

/** Creates a task with the title from the form. */
export async function createTask(
  teamId: string,
  status: Status,
  assigneeId: string | null,
  _previous: ActionState,
  form: FormData,
): Promise<ActionState> {
  const title = toLine(String(form.get("title")));
  const { error } = await change<Task>("POST", `${teamApi(teamId)}/tasks`, {
    title,
    status,
    assigneeId,
  });
  refresh();
  return { error, value: title };
}

/** Changes a task. Returns the text of the error. */
export async function updateTask(
  teamId: string,
  taskId: string,
  fields: TaskChange,
): Promise<string | undefined> {
  const { error } = await change(
    "PATCH",
    `${teamApi(teamId)}/tasks/${encodeURIComponent(taskId)}`,
    fields,
  );
  refresh();
  return error;
}

/** Creates a team and opens its board. */
export async function createTeam(
  _previous: ActionState,
  form: FormData,
): Promise<ActionState> {
  const { data, error } = await change<Team>("POST", "/api/teams", {
    name: form.get("name"),
  });
  if (!data) {
    return { error };
  }
  redirect(boardPath(data.id));
}

/** Renames a team. */
export async function renameTeam(
  teamId: string,
  _previous: ActionState,
  form: FormData,
): Promise<ActionState> {
  const { error } = await change("PATCH", teamApi(teamId), {
    name: form.get("name"),
  });
  refresh();
  return { error };
}

/** Deletes a team with its tasks and files. */
export async function deleteTeam(teamId: string): Promise<ActionState> {
  const { error } = await change("DELETE", teamApi(teamId));
  if (error) {
    return { error };
  }
  redirect(APP_PATH);
}

/** Removes a member from a team. */
export async function removeMember(
  teamId: string,
  userId: string,
): Promise<ActionState> {
  const { error } = await change(
    "DELETE",
    `${teamApi(teamId)}/members/${encodeURIComponent(userId)}`,
  );
  refresh();
  return { error };
}

/** Removes the user from a team and opens another one. */
export async function leaveTeam(
  teamId: string,
  accountId: string,
): Promise<ActionState> {
  const { error } = await removeMember(teamId, accountId);
  if (error) {
    return { error };
  }
  redirect(APP_PATH);
}

/** Creates an invitation and returns its link. */
export async function createInvite(teamId: string): Promise<ActionState> {
  const { data, error } = await change<Invite>(
    "POST",
    `${teamApi(teamId)}/invite`,
  );
  return data
    ? { value: new URL(invitePath(data.token), publicUrl()).href }
    : { error };
}

/** Revokes the invitation of a team. */
export async function revokeInvite(teamId: string): Promise<ActionState> {
  const { error } = await change("DELETE", `${teamApi(teamId)}/invite`);
  return { error };
}

/** Adds the user to the team of an invitation and opens its board. */
export async function joinTeam(token: string): Promise<ActionState> {
  const { data, error } = await change<Team>(
    "POST",
    `/api/invites/${encodeURIComponent(token)}`,
  );
  if (!data) {
    return { error };
  }
  redirect(boardPath(data.id));
}

/** Saves the language in the account and in the browser. */
export async function setLanguage(form: FormData): Promise<void> {
  const language = String(form.get("language"));
  if (isLocale(language)) {
    (await cookies()).set(LANGUAGE_COOKIE, language, languageCookie());
    await change("PATCH", "/api/me", { language });
  }
  refresh();
}

/** Saves the colors of the working part. */
export async function setTheme(form: FormData): Promise<void> {
  const theme = form.get("theme");
  if (isTheme(theme)) {
    (await cookies()).set(THEME_COOKIE, theme, preferenceCookie());
  }
  refresh();
}
