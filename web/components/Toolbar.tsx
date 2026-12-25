/**
 * @see https://tailwindcss.com/docs/responsive-design#container-queries
 * @see https://v2.tauri.app/learn/window-customization/#manual-implementation-of-data-tauri-drag-region
 */
import { useApp } from "@/components/AppContext";
import { AccountButton } from "@/components/AccountButton";
import { NewTaskButton } from "@/components/NewTaskButton";
import { SidebarToggle } from "@/components/SidebarToggle";
import { SyncState } from "@/components/SyncState";
import { TeamButton } from "@/components/TeamButton";
import { DOWNLOAD_URL } from "@/lib/download";
import type { Team } from "@/lib/types";

/** Properties of the toolbar. */
interface ToolbarProps {
  team: Team;
  /** Name of the open section. */
  title: string;
  /** Tells whether the board is open. */
  isBoard: boolean;
}

/**
 * Toolbar over the content area, on the background of the window.
 *
 * - shows the button of the sidebar and the name of the section
 * - shows the state of the exchange, the link to the Mac app and the button of a new task
 * - shows the team and the account on a narrow screen
 * - moves the window of the Mac app with its free space
 */
export function Toolbar({ team, title, isBoard }: ToolbarProps) {
  const { texts } = useApp();
  return (
    <header
      data-tauri-drag-region
      className="@container flex shrink-0 items-center gap-3 border-line phone:h-bar phone:border-b phone:px-4 wide:box-content wide:h-control wide:py-2 wide:pointer-coarse:h-touch wide:desktop:pt-0"
    >
      <TeamButton team={team} />
      <div
        data-tauri-drag-region
        className="flex min-w-0 items-center gap-3 text-sm phone:hidden"
      >
        <SidebarToggle />
        <div aria-hidden className="h-4 w-px shrink-0 bg-line" />
        <h1
          data-tauri-drag-region
          className="truncate font-medium tracking-normal"
        >
          {title}
        </h1>
      </div>
      <div
        data-tauri-drag-region
        className="ml-auto flex shrink-0 items-center gap-1"
      >
        <SyncState />
        <a
          href={DOWNLOAD_URL}
          className="mx-3 border-b border-foreground/25 text-sm whitespace-nowrap outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 phone:hidden desktop:hidden"
        >
          {texts.download}
        </a>
        <span className="flex shrink-0 phone:hidden">
          <NewTaskButton teamId={team.id} isBoard={isBoard} />
        </span>
        <span className="flex shrink-0 wide:hidden">
          <AccountButton />
        </span>
      </div>
    </header>
  );
}
