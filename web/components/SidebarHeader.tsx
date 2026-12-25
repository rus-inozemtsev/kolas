/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ChevronsUpDown, PanelLeft, Plus } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { AppLink } from "@/components/AppLink";
import { TeamMark } from "@/components/TeamMark";
import { TEAMS_ID } from "@/components/TeamMenu";
import { boardPath, NEW_TASK_PARAM } from "@/lib/paths";
import {
  SIDEBAR_BUTTON_ID,
  toggleSidebar,
  useSidebarCompact,
} from "@/lib/sidebar";
import type { Team } from "@/lib/types";

/** Styles of a button of the row. */
const BUTTON = "ui-button ui-button-quiet ui-button-icon";

/** Properties of the row. */
interface SidebarHeaderProps {
  team: Team;
  /** Tells whether the board is open, which has the form of a new task. */
  isBoard: boolean;
}

/**
 * Top of the sidebar: a row, or a column of buttons in the narrow form.
 *
 * - makes the sidebar narrow or wide
 * - shows the team switcher and the button of a new task
 * - keeps only the letter of the team in the narrow sidebar
 */
export function SidebarHeader({ team, isBoard }: SidebarHeaderProps) {
  const { texts } = useApp();
  const isCompact = useSidebarCompact();
  const label = isCompact ? texts.widePanel : texts.compactPanel;
  const compose = {
    "data-key": "KeyN ⌃⌥KeyN ⌘KeyN",
    "aria-label": texts.newTask,
    title: `${texts.newTask} N`,
    className: BUTTON,
    children: <Plus aria-hidden className="size-4" />,
  };
  return (
    <div className="flex shrink-0 items-center gap-1 px-1 compact:flex-col compact:gap-2">
      <button
        type="button"
        id={SIDEBAR_BUTTON_ID}
        data-key="⌘KeyB"
        aria-label={label}
        aria-expanded={!isCompact}
        title={`${label} ⌘B`}
        onClick={toggleSidebar}
        className={BUTTON}
      >
        <PanelLeft aria-hidden className="size-4" />
      </button>
      <button
        type="button"
        popoverTarget={TEAMS_ID}
        data-key="KeyT"
        aria-label={`${texts.team}: ${team.name}`}
        title={team.name}
        className="flex h-control min-w-0 flex-1 items-center gap-2 rounded-control px-1.5 text-left font-medium outline-none hover:bg-hover focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset pointer-coarse:h-touch compact:w-control compact:flex-none compact:justify-center compact:px-0 compact:pointer-coarse:w-touch"
      >
        <TeamMark name={team.name} />
        <span className="min-w-0 truncate compact:hidden">{team.name}</span>
        <ChevronsUpDown
          aria-hidden
          className="size-3.5 shrink-0 text-faint compact:hidden"
        />
      </button>
      {isBoard ? (
        <button type="button" data-compose {...compose} />
      ) : (
        <AppLink
          href={boardPath(team.id, { [NEW_TASK_PARAM]: "1" })}
          {...compose}
        />
      )}
    </div>
  );
}
