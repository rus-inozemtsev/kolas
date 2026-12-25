/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Plus, Settings } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { AppLink } from "@/components/AppLink";
import { TeamList } from "@/components/TeamList";
import { NEW_TEAM_PATH, settingsPath } from "@/lib/paths";
import type { Team } from "@/lib/types";

/** Identifier of the menu. */
export const TEAMS_ID = "teams";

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
      className="ui-menu fixed inset-auto m-0 max-h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-var(--spacing)*27)] w-72 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain phone:top-[calc(env(safe-area-inset-top)+--spacing(14))] phone:left-[calc(env(safe-area-inset-left)+--spacing(2))] wide:top-[calc(env(safe-area-inset-top)+--spacing(12))] wide:left-[calc(env(safe-area-inset-left)+--spacing(13))] wide:pointer-coarse:top-[calc(env(safe-area-inset-top)+--spacing(14))] wide:pointer-coarse:left-[calc(env(safe-area-inset-left)+--spacing(15))] wide:desktop:top-21 wide:compact:top-[calc(env(safe-area-inset-top)+--spacing(13))] wide:compact:pointer-coarse:top-[calc(env(safe-area-inset-top)+--spacing(15))] wide:compact:left-[calc(env(safe-area-inset-left)+--spacing(17))] wide:compact:desktop:top-23"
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
