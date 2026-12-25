/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ChevronsUpDown, CircleUser, Layers, Plus, Search } from "lucide-react";
import type { ReactNode } from "react";
import { AccountMenu } from "@/components/AccountMenu";
import { useApp } from "@/components/AppContext";
import { AppLink } from "@/components/AppLink";
import { AppKeys } from "@/components/AppKeys";
import { KeysWindow } from "@/components/KeysWindow";
import { Sidebar, TEAMS_ID } from "@/components/Sidebar";
import { TeamMark } from "@/components/TeamMark";
import { TeamMenu } from "@/components/TeamMenu";
import type { TeamSummary } from "@/lib/board";
import { boardPath, MINE } from "@/lib/paths";
import { COMPOSE_BUTTON } from "@/lib/styles";
import type { Team } from "@/lib/types";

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

/** Window of a team: the sidebar, or the bar at the bottom of a narrow screen, around the main panel. */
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
  return (
    <div className="flex h-(--app-height) pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-sm max-md:flex-col">
      <Sidebar
        team={team}
        members={members}
        count={count}
        who={who}
        query={query}
      />
      <main className="flex min-h-0 min-w-0 flex-1 overflow-hidden border-line md:my-2 md:mr-2 md:rounded-panel md:border md:bg-panel">
        {children}
      </main>
      <nav
        data-bottom-bar
        aria-label={texts.tasks}
        className="flex shrink-0 items-center gap-1 border-t border-line px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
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

/** Button that opens the menu of the teams where the sidebar is hidden. */
export function TeamButton({ team }: { team: Team }) {
  return (
    <button
      type="button"
      popoverTarget={TEAMS_ID}
      aria-label={team.name}
      className="-ml-1.5 flex h-touch min-w-0 items-center gap-2 rounded-control px-1.5 text-base font-semibold outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/30 md:hidden"
    >
      <TeamMark name={team.name} />
      <span className="min-w-0 truncate">{team.name}</span>
      <ChevronsUpDown aria-hidden className="size-3.5 shrink-0 text-faint" />
    </button>
  );
}
