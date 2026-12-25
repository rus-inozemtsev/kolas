/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { CircleUser, Layers, Plus, Search } from "lucide-react";
import type { ReactNode } from "react";
import { AccountMenu } from "@/components/AccountMenu";
import { useApp } from "@/components/AppContext";
import { AppLink } from "@/components/AppLink";
import { AppKeys } from "@/components/AppKeys";
import { KeysWindow } from "@/components/KeysWindow";
import { Sidebar } from "@/components/Sidebar";
import { TeamMenu } from "@/components/TeamMenu";
import { Toolbar } from "@/components/Toolbar";
import type { TeamSummary } from "@/lib/board";
import { boardPath, MINE } from "@/lib/paths";
import { COMPOSE_BUTTON } from "@/lib/styles";
import { memberName, type Team } from "@/lib/types";

/** Identifier of the search field on a narrow screen. */
export const PHONE_SEARCH_ID = "phone-search";

/** Styles of an item of the bottom bar. */
const TAB =
  "flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-control text-xs text-muted outline-none focus-visible:ring-3 focus-visible:ring-foreground/30 aria-[current]:text-foreground";

/** Properties of the shell. */
interface AppShellProps extends TeamSummary {
  team: Team;
  teams: Team[];
  /** Selected filter by the assignee, or null outside of the board. */
  who: string | null;
  query?: string;
  /** Tells whether the whole board has no tasks. */
  isBoardEmpty: boolean;
  children: ReactNode;
}

/** Window of a team: the sidebar, or the bar at the bottom of a narrow screen, next to the toolbar and the content area. */
export function AppShell({
  team,
  teams,
  members,
  count,
  who,
  query = "",
  isBoardEmpty,
  children,
}: AppShellProps) {
  const { texts } = useApp();
  const member = members.find(({ userId }) => userId === who);
  let title = member ? memberName(member) : texts.allTasks;
  if (who === null) {
    title = texts.teamSettings;
  } else if (who === MINE) {
    title = texts.myTasks;
  }
  return (
    <div className="flex h-(--app-height) pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-sm phone:flex-col wide:pb-[env(safe-area-inset-bottom)]">
      <Sidebar
        team={team}
        members={members}
        count={count}
        who={who}
        query={query}
      />
      <main className="flex min-h-0 min-w-0 flex-1 flex-col wide:pr-2 wide:pb-2">
        <Toolbar team={team} title={title} isBoard={who !== null} />
        <div className="relative flex min-h-0 flex-1 overflow-hidden border-line bg-panel wide:@container/work wide:rounded-panel wide:border">
          {children}
        </div>
      </main>
      <nav
        data-bottom-bar
        aria-label={texts.tasks}
        className="flex shrink-0 items-center gap-1 border-t border-line px-2 pb-[env(safe-area-inset-bottom)] wide:hidden"
      >
        <AppLink
          href={boardPath(team.id)}
          aria-current={who === "" ? "page" : undefined}
          className={TAB}
        >
          <Layers aria-hidden className="size-5" />
          {texts.tasks}
        </AppLink>
        <AppLink
          href={boardPath(team.id, { who: MINE })}
          aria-current={who === MINE ? "page" : undefined}
          className={TAB}
        >
          <CircleUser aria-hidden className="size-5" />
          {texts.mine}
        </AppLink>
        {who !== null && (
          <>
            <label htmlFor={PHONE_SEARCH_ID} className={TAB}>
              <Search aria-hidden className="size-5" />
              {texts.search}
            </label>
            <button
              type="button"
              data-compose
              aria-label={texts.newTask}
              className={`ui-button ml-1 h-touch w-14 ${isBoardEmpty ? "ui-button-secondary" : COMPOSE_BUTTON}`}
            >
              <Plus aria-hidden className="size-5" />
            </button>
          </>
        )}
      </nav>
      <TeamMenu team={team} teams={teams} />
      <AccountMenu isInSidebar />
      <KeysWindow texts={texts} />
      <AppKeys />
    </div>
  );
}
