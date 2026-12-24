/** Address of the working part. */
export const APP_PATH = "/app";

/** Address that opens the registration to a new visitor and the teams to a signed-in one. */
export const START_PATH = `${APP_PATH}/start`;

/**
 * Addresses that the Mac app replaces with its own actions.
 * The website has no pages at them and shows the links only in the app.
 */
export const DESKTOP_PATHS = {
  settings: `${APP_PATH}/desktop/settings`,
  update: `${APP_PATH}/desktop/update`,
  signOut: `${APP_PATH}/desktop/sign-out`,
} as const;

/** Address of the form of a new team. */
export const NEW_TEAM_PATH = `${APP_PATH}/new`;

/** Value of the filter that selects the tasks of the user. */
export const MINE = "me";

/** Name of the parameter that opens the form of a new task. */
export const NEW_TASK_PARAM = "new";

/** Address that opens the form of a new task in the last team. */
export const NEW_TASK_PATH = `${APP_PATH}?${NEW_TASK_PARAM}=1`;

/** Parameters of the address of a board. */
export interface BoardQuery {
  /** Words to search. */
  q?: string;
  /** Identifier of the assignee, or the value for the user. */
  who?: string;
  /** Identifier of the open task. */
  task?: string;
  /** Number of loaded tasks in each column. */
  todo?: string;
  doing?: string;
  done?: string;
  /** Request to open the form of a new task. */
  [NEW_TASK_PARAM]?: string;
}

/** Returns the address of a board without empty parameters. */
export function boardPath(teamId: string, query: BoardQuery = {}): string {
  const params = new URLSearchParams(
    Object.entries(query).filter(([, value]) => value),
  );
  return `${APP_PATH}/${teamId}${params.size > 0 ? `?${params}` : ""}`;
}

/** Returns the address of the settings of a team. */
export function settingsPath(teamId: string): string {
  return `${APP_PATH}/${teamId}/settings`;
}

/** Returns the address of an invitation. */
export function invitePath(token: string): string {
  return `${APP_PATH}/invite/${encodeURIComponent(token)}`;
}
