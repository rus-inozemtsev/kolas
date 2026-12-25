/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ChevronRight } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { AppLink } from "@/components/AppLink";
import { AccountButton } from "@/components/AccountButton";
import { TeamButton } from "@/components/TeamButton";
import { SyncState } from "@/components/SyncState";
import { DOWNLOAD_URL } from "@/lib/download";
import { boardPath } from "@/lib/paths";
import type { Team } from "@/lib/types";

/** Properties of the toolbar. */
interface ToolbarProps {
  team: Team;
  /** Name of the open section. */
  title: string;
}

/**
 * Toolbar over the content area, on the background of the window.
 *
 * - shows the path to the section, the state of the exchange and the link to the Mac app
 * - shows the team and the account on a narrow screen
 * - moves the window of the Mac app with its free space
 */
export function Toolbar({ team, title }: ToolbarProps) {
  const { texts } = useApp();
  return (
    <header
      data-tauri-drag-region
      className="@container flex shrink-0 items-center gap-3 border-line phone:h-bar phone:border-b phone:px-4 wide:box-content wide:h-control wide:py-2 wide:pointer-coarse:h-touch wide:desktop:pt-1"
    >
      <TeamButton team={team} />
      <span
        data-tauri-drag-region
        className="flex min-w-0 items-center gap-1.5 text-sm phone:hidden"
      >
        <AppLink
          href={boardPath(team.id)}
          className="truncate rounded @max-md:hidden text-muted outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset"
        >
          {team.name}
        </AppLink>
        <ChevronRight
          aria-hidden
          className="size-3.5 shrink-0 text-faint desktop:pointer-events-none @max-md:hidden"
        />
        <h1 className="truncate font-medium tracking-normal desktop:pointer-events-none">
          {title}
        </h1>
      </span>
      <div
        data-tauri-drag-region
        className="ml-auto flex shrink-0 items-center gap-3"
      >
        <SyncState />
        <a
          href={DOWNLOAD_URL}
          className="border-b border-foreground/25 text-sm whitespace-nowrap outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 phone:hidden desktop:hidden"
        >
          {texts.download}
        </a>
        <span className="flex shrink-0 wide:hidden">
          <AccountButton />
        </span>
      </div>
    </header>
  );
}
