/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import {
  ChevronsUpDown,
  CircleUser,
  Download,
  Keyboard,
  Layers,
  Settings,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { Key } from "@/components/Key";
import { SearchField } from "@/components/SearchField";
import { TeamMark } from "@/components/TeamMark";
import type { TeamSummary } from "@/lib/board";
import type { AppMessages } from "@/lib/messages";
import { boardPath, DESKTOP_PATHS, MINE, settingsPath } from "@/lib/paths";
import { memberName, type Team } from "@/lib/types";

/** Identifier of the menu with the teams. */
export const TEAMS_ID = "teams";

/** Identifier of the window with the keys. */
export const KEYS_ID = "keys";

/** Styles of an item of the panel. */
const ITEM =
  "flex h-8 w-full shrink-0 items-center gap-2.5 rounded-control px-2 text-left text-muted outline-none hover:bg-hover hover:text-foreground focus-visible:ring-2 focus-visible:ring-field aria-[current]:bg-selected aria-[current]:font-medium aria-[current]:text-foreground";

/** Properties of the panel. */
interface SidebarProps extends TeamSummary {
  team: Team;
  accountId: string;
  /** Selected filter by the assignee, or null outside of the board. */
  who: string | null;
  query: string;
  texts: AppMessages;
}

/** Side panel of a team: the team switcher, the filters, the search and the members. */
export function Sidebar({
  team,
  members,
  count,
  accountId,
  who,
  query,
  texts,
}: SidebarProps) {
  const isMine = who === MINE;
  return (
    <aside className="flex w-58 shrink-0 flex-col gap-0.5 px-2 pt-2 pb-3 text-[0.8125rem] max-lg:hidden">
      <button
        type="button"
        popoverTarget={TEAMS_ID}
        data-key="KeyT"
        className="mb-2 flex h-11 items-center gap-2 rounded-control px-1.5 text-sm font-semibold outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-field"
      >
        <TeamMark name={team.name} />
        <span className="min-w-0 truncate">{team.name}</span>
        <ChevronsUpDown aria-hidden className="size-3.5 shrink-0 text-faint" />
      </button>
      <Link
        href={boardPath(team.id)}
        aria-current={who === "" ? "page" : undefined}
        className={ITEM}
      >
        <Layers aria-hidden className="size-4 shrink-0" />
        {texts.allTasks}
        <span className="ml-auto font-normal text-faint tabular-nums">
          {count.all || ""}
        </span>
      </Link>
      <Link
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
      </Link>
      <SearchField label={texts.search} query={query} teamId={team.id} />
      <h2 className="mt-5 flex h-7 shrink-0 items-center px-2 text-xs font-normal tracking-normal text-faint">
        {texts.members}
      </h2>
      <div className="flex min-h-0 flex-col gap-0.5 overflow-y-auto [scrollbar-width:thin]">
        {members.map((member) => (
          <Link
            key={member.userId}
            href={boardPath(team.id, {
              who: member.userId === accountId ? MINE : member.userId,
            })}
            aria-current={who === member.userId ? "page" : undefined}
            className={ITEM}
          >
            <Avatar
              name={memberName(member)}
              isMe={member.userId === accountId}
              className="-mx-0.5"
            />
            <span className="truncate">{memberName(member)}</span>
          </Link>
        ))}
      </div>
      {team.role === "owner" && (
        <Link href={settingsPath(team.id)} className={ITEM}>
          <UserPlus aria-hidden className="size-4 shrink-0" />
          {texts.inviteMember}
        </Link>
      )}
      <Link
        href={settingsPath(team.id)}
        aria-current={who === null ? "page" : undefined}
        className={`mt-auto ${ITEM}`}
      >
        <Settings aria-hidden className="size-4 shrink-0" />
        {texts.teamSettings}
      </Link>
      <a
        href={DESKTOP_PATHS.update}
        className={`not-update-ready:hidden ${ITEM}`}
      >
        <Download aria-hidden className="size-4 shrink-0" />
        <span className="mr-auto text-foreground">{texts.installUpdate}</span>
        <Key>⌘U</Key>
      </a>
      <button
        type="button"
        popoverTarget={KEYS_ID}
        data-key="⇧Slash ⌘Slash"
        className={ITEM}
      >
        <Keyboard aria-hidden className="size-4 shrink-0" />
        <span className="mr-auto">{texts.keys}</span>
        <Key>?</Key>
      </button>
    </aside>
  );
}
