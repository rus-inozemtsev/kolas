/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ChevronsUpDown, CircleUser, Layers, Plus, Search } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { AppKeys } from "@/components/AppKeys";
import { KeysWindow } from "@/components/KeysWindow";
import { Sidebar, TEAMS_ID } from "@/components/Sidebar";
import { TeamMark } from "@/components/TeamMark";
import { TeamMenu } from "@/components/TeamMenu";
import type { TeamSummary } from "@/lib/board";
import type { AppMessages } from "@/lib/messages";
import { boardPath, MINE } from "@/lib/paths";
import type { Team } from "@/lib/types";

/** Identifier of the search field on a narrow screen. */
export const PHONE_SEARCH_ID = "phone-search";

/** Styles of an item of the bottom bar. */
const TAB =
  "flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-xs text-muted outline-none focus-visible:text-foreground aria-[current]:text-foreground";

/** Properties of the shell. */
interface AppShellProps extends TeamSummary {
  team: Team;
  teams: Team[];
  accountId: string;
  /** Selected filter by the assignee, or null outside of the board. */
  who: string | null;
  query?: string;
  texts: AppMessages;
  children: ReactNode;
}

/** Window of a team: the side panel, or the bar at the bottom of a narrow screen, around the main panel. */
export function AppShell({
  team,
  teams,
  members,
  count,
  accountId,
  who,
  query = "",
  texts,
  children,
}: AppShellProps) {
  return (
    <div className="flex h-(--app-height) pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] text-sm max-md:flex-col">
      <Sidebar
        team={team}
        members={members}
        count={count}
        accountId={accountId}
        who={who}
        query={query}
        texts={texts}
      />
      <main className="flex min-h-0 min-w-0 flex-1 overflow-hidden border-line md:my-2 desktop:mt-0 md:mr-2 md:rounded-panel md:border md:bg-panel md:max-lg:ml-2">
        {children}
      </main>
      <nav
        aria-label={texts.tasks}
        className="flex shrink-0 items-center gap-1 border-t border-line px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <Link
          href={boardPath(team.id)}
          aria-current={who === "" ? "page" : undefined}
          className={TAB}
        >
          <Layers aria-hidden className="size-5" />
          {texts.tasks}
        </Link>
        <Link
          href={boardPath(team.id, { who: MINE })}
          aria-current={who === MINE ? "page" : undefined}
          className={TAB}
        >
          <CircleUser aria-hidden className="size-5" />
          {texts.mine}
        </Link>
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
              className="ml-1 flex h-touch w-14 shrink-0 items-center justify-center rounded-control bg-foreground text-background outline-none focus-visible:ring-3 focus-visible:ring-foreground/30"
            >
              <Plus aria-hidden className="size-5" />
            </button>
          </>
        )}
      </nav>
      <TeamMenu team={team} teams={teams} texts={texts} />
      <KeysWindow texts={texts} />
      <AppKeys />
    </div>
  );
}

/** Button that opens the menu of the teams where the side panel is hidden. */
export function TeamButton({ team }: { team: Team }) {
  return (
    <button
      type="button"
      popoverTarget={TEAMS_ID}
      className="-ml-1.5 flex h-touch min-w-0 items-center gap-2 rounded-control px-1.5 text-base font-semibold outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-field lg:hidden"
    >
      <TeamMark name={team.name} />
      <span className="min-w-0 truncate">{team.name}</span>
      <ChevronsUpDown aria-hidden className="size-3.5 shrink-0 text-faint" />
    </button>
  );
}
