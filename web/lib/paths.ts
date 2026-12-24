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
  signIn: `${APP_PATH}/desktop/sign-in`,
  signOut: `${APP_PATH}/desktop/sign-out`,
  language: `${APP_PATH}/desktop/language`,
} as const;

/** Address that leads to the account page of the auth service. */
export const ACCOUNT_PATH = `${APP_PATH}/account`;

/** Address of the form of a new team. */
export const NEW_TEAM_PATH = `${APP_PATH}/new`;

/** Value of the filter that selects the tasks of the user. */
export const MINE = "me";

/** Name of the parameter that opens the form of a new task. */
export const NEW_TASK_PARAM = "new";

/** Address that opens the form of a new task in the last team. */
export const NEW_TASK_PATH = `${APP_PATH}?${NEW_TASK_PARAM}=1`;

/** Name of the parameter with a language that an address of the working part sets. */
export const LANGUAGE_PARAM = "lang";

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

/** Form of the identifier of a team. */
const TEAM_ID_PATTERN = /^[0-9a-f-]{36}$/i;

/** Names of the parameters of a board. */
const QUERY_NAMES = [
  "q",
  "who",
  "task",
  "todo",
  "doing",
  "done",
  NEW_TASK_PARAM,
] as const satisfies (keyof BoardQuery)[];

/** Screen of the working part that an address opens. */
export interface Place {
  /** Identifier of the team, or null outside of a team. */
  teamId: string | null;
  isSettings: boolean;
  isNewTeam: boolean;
  /** Tells whether the address is an invitation, which only the service can open. */
  isInvite: boolean;
  query: BoardQuery;
}

/**
 * Finds the screen of an address of the working part.
 *
 * - takes the path without the root of the working part
 * - recognizes a team by the form of its identifier
 * - recognizes the form of a new team, the settings and an invitation
 * - reads the parameters of the board
 */
export function parseAddress(address: string): Place {
  const [path, search] = address.split("?");
  const [first, second] = path.slice(APP_PATH.length + 1).split("/");
  const params = new URLSearchParams(search);
  return {
    teamId: TEAM_ID_PATTERN.test(first) ? first : null,
    isSettings: second === "settings",
    isNewTeam: path === NEW_TEAM_PATH,
    isInvite: first === "invite",
    query: Object.fromEntries(
      QUERY_NAMES.flatMap((name) => {
        const value = params.get(name);
        return value ? [[name, value]] : [];
      }),
    ),
  };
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
