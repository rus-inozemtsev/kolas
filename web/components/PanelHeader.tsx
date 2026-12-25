/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ChevronRight } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { AppLink } from "@/components/AppLink";
import { AccountButton } from "@/components/AccountButton";
import { TeamButton } from "@/components/AppShell";
import { SyncState } from "@/components/SyncState";
import { DOWNLOAD_URL } from "@/lib/download";
import { boardPath } from "@/lib/paths";
import type { Team } from "@/lib/types";

/** Properties of the header. */
interface PanelHeaderProps {
  team: Team;
  /** Name of the open section. */
  title: string;
}

/** Header of the main panel: the path to the section, the state of the exchange and the Mac app. A narrow screen has the team and the account in it. */
export function PanelHeader({ team, title }: PanelHeaderProps) {
  const { texts } = useApp();
  return (
    <header className="@container flex h-bar shrink-0 items-center gap-3 border-line px-4 md:border-b">
      <TeamButton team={team} />
      <span className="flex min-w-0 items-center gap-1.5 text-sm max-md:hidden">
        <AppLink
          href={boardPath(team.id)}
          className="truncate rounded @max-md:hidden text-muted outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset"
        >
          {team.name}
        </AppLink>
        <ChevronRight
          aria-hidden
          className="size-3.5 shrink-0 text-faint @max-md:hidden"
        />
        <h1 className="truncate font-medium tracking-normal">{title}</h1>
      </span>
      <div className="ml-auto flex shrink-0 items-center gap-3">
        <SyncState />
        <a
          href={DOWNLOAD_URL}
          className="border-b border-foreground/25 text-sm whitespace-nowrap outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 max-md:hidden desktop:hidden"
        >
          {texts.download}
        </a>
        <span className="flex shrink-0 md:hidden">
          <AccountButton />
        </span>
      </div>
    </header>
  );
}
