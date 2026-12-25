/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Plus, Settings } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { AppLink } from "@/components/AppLink";
import { TEAMS_ID } from "@/components/Sidebar";
import { TeamList } from "@/components/TeamList";
import { NEW_TEAM_PATH, settingsPath } from "@/lib/paths";
import type { Team } from "@/lib/types";

/** Properties of the menu. */
interface TeamMenuProps {
  team: Team;
  teams: Team[];
}

/** Menu that switches the team of the whole window. */
export function TeamMenu({ team, teams }: TeamMenuProps) {
  const { texts } = useApp();
  return (
    <div
      id={TEAMS_ID}
      popover="auto"
      aria-label={texts.teams}
      className="ui-menu fixed top-14 left-2 m-0 w-72 max-w-[calc(100vw-1rem)] md:top-12 md:left-13 desktop:top-25 md:desktop:top-21"
    >
      <TeamList
        teams={teams}
        currentId={team.id}
        label={texts.findTeam}
        emptyText={texts.notFound}
      />
      <div className="mt-1.5 border-t border-line pt-1.5">
        <AppLink href={settingsPath(team.id)} className="ui-menu-item">
          <Settings aria-hidden className="mx-1 size-4 shrink-0 text-muted" />
          {texts.teamSettings}
        </AppLink>
        <AppLink href={NEW_TEAM_PATH} className="ui-menu-item">
          <Plus aria-hidden className="mx-1 size-4 shrink-0 text-muted" />
          {texts.newTeam}
        </AppLink>
      </div>
    </div>
  );
}
