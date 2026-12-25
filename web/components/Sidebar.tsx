/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { CircleUser, Layers, Search, Settings, UserPlus } from "lucide-react";
import { AccountButton } from "@/components/AccountButton";
import { useApp } from "@/components/AppContext";
import { AppLink } from "@/components/AppLink";
import { Avatar } from "@/components/Avatar";
import { SearchField } from "@/components/SearchField";
import { SidebarHeader } from "@/components/SidebarHeader";
import { WindowHeader } from "@/components/WindowHeader";
import type { TeamSummary } from "@/lib/board";
import { boardPath, MINE, settingsPath } from "@/lib/paths";
import { focusField } from "@/lib/sidebar";
import { memberName, type Team } from "@/lib/types";

/** Identifier of the menu with the teams. */
export const TEAMS_ID = "teams";

/** Identifier of the window with the keys. */
export const KEYS_ID = "keys";

/** Identifier of the search field of the sidebar. */
const SEARCH_ID = "sidebar-search";

/** Makes the sidebar wide and moves the focus to its search field. */
function openSearch(): void {
  const field = document.getElementById(SEARCH_ID);
  if (field) {
    focusField(field);
  }
}

/** Styles of an item of the sidebar. */
const ITEM =
  "flex h-8 w-full shrink-0 items-center gap-2.5 rounded-control px-2 text-left text-muted outline-none hover:bg-hover hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset aria-[current]:bg-selected aria-[current]:font-medium aria-[current]:text-foreground";

/** Properties of the sidebar. */
interface SidebarProps extends TeamSummary {
  team: Team;
  /** Selected filter by the assignee, or null outside of the board. */
  who: string | null;
  query: string;
}

/**
 * Sidebar of a team.
 *
 * - shows the team switcher, the search, the filters, the members and the settings of the team
 * - shows the user at the bottom
 * - keeps only the buttons in the narrow form
 */
export function Sidebar({ team, members, count, who, query }: SidebarProps) {
  const { account, texts } = useApp();
  const isMine = who === MINE;
  return (
    <aside className="flex w-sidebar shrink-0 flex-col gap-1 px-2 pt-2 pb-3 text-sm phone:hidden desktop:pt-0 compact:w-22 compact:gap-2">
      <WindowHeader isInSidebar />
      <SidebarHeader team={team} isBoard={who !== null} />
      <button
        type="button"
        aria-label={texts.search}
        title={`${texts.search} /`}
        onClick={openSearch}
        className="ui-button ui-button-quiet ui-button-icon hidden self-center compact:flex"
      >
        <Search aria-hidden className="size-4" />
      </button>
      <SearchField
        id={SEARCH_ID}
        label={texts.search}
        query={query}
        teamId={team.id}
        className="compact:hidden"
      />
      <nav
        aria-label={texts.tasks}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-width:thin] compact:hidden"
      >
        <AppLink
          href={boardPath(team.id)}
          aria-current={who === "" ? "page" : undefined}
          className={ITEM}
        >
          <Layers aria-hidden className="size-4 shrink-0" />
          {texts.allTasks}
          <span className="ml-auto font-normal text-faint tabular-nums">
            {count.all || ""}
          </span>
        </AppLink>
        <AppLink
          href={boardPath(team.id, { who: isMine ? undefined : MINE })}
          aria-current={isMine ? "page" : undefined}
          data-key="KeyM"
          className={ITEM}
        >
          <CircleUser aria-hidden className="size-4 shrink-0" />
          {texts.myTasks}
          <span className="ml-auto font-normal text-faint tabular-nums">
            {count.mine || ""}
          </span>
        </AppLink>
        <h2 className="mt-5 flex h-7 shrink-0 items-center px-2 text-xs font-normal tracking-normal text-faint">
          {texts.members}
        </h2>
        <div className="flex flex-col">
          {members.map((member) => (
            <AppLink
              key={member.userId}
              href={boardPath(team.id, {
                who: member.userId === account.id ? MINE : member.userId,
              })}
              aria-current={who === member.userId ? "page" : undefined}
              className={ITEM}
            >
              <Avatar
                name={memberName(member)}
                isMe={member.userId === account.id}
                className="-mx-1"
              />
              <span className="truncate">{memberName(member)}</span>
            </AppLink>
          ))}
        </div>
        {team.role === "owner" && (
          <AppLink href={settingsPath(team.id)} className={ITEM}>
            <UserPlus aria-hidden className="size-4 shrink-0" />
            {texts.inviteMember}
          </AppLink>
        )}
        <AppLink
          href={settingsPath(team.id)}
          aria-current={who === null ? "page" : undefined}
          className={`mt-5 ${ITEM}`}
        >
          <Settings aria-hidden className="size-4 shrink-0" />
          {texts.teamSettings}
        </AppLink>
      </nav>
      <AccountButton isRow />
    </aside>
  );
}
