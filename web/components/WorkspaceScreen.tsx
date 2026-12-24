import { useApp } from "@/components/AppContext";
import { AppShell } from "@/components/AppShell";
import { BoardPage } from "@/components/BoardPage";
import { FirstTeam } from "@/components/FirstTeam";
import { TaskPanel } from "@/components/TaskPanel";
import { TeamMissing } from "@/components/TeamMissing";
import { TeamSettings } from "@/components/TeamSettings";
import type { WorkspaceView } from "@/lib/board";
import { APP_PATH, boardPath, type Place } from "@/lib/paths";

/** Properties of the screen. */
interface WorkspaceScreenProps {
  view: WorkspaceView;
  place: Place;
}

/** Screen that an address of the working part opens. */
export function WorkspaceScreen({ view, place }: WorkspaceScreenProps) {
  const { texts } = useApp();
  const { teams, team, members, count, columns, details, isPartial } = view;
  const { teamId, isSettings, query } = place;
  if (!teamId) {
    return <FirstTeam backPath={teams.length > 0 ? APP_PATH : undefined} />;
  }
  if (!team) {
    return <TeamMissing text={texts.teamMissing} label={texts.toMyTeams} />;
  }
  const isBoardEmpty =
    !isSettings &&
    !isPartial &&
    !query.q &&
    !query.who &&
    columns.every(({ total }) => total === 0);
  return (
    <AppShell
      key={team.id}
      team={team}
      teams={teams}
      members={members}
      count={count}
      who={isSettings ? null : (query.who ?? "")}
      query={query.q}
      isBoardEmpty={isBoardEmpty}
    >
      {isSettings ? (
        <TeamSettings team={team} members={members} />
      ) : (
        <BoardPage
          team={team}
          members={members}
          columns={columns}
          query={query}
          isBoardEmpty={isBoardEmpty}
          isPartial={isPartial}
        />
      )}
      {!isSettings && query.task && (details || !isPartial) && (
        <TaskPanel
          key={query.task}
          teamId={team.id}
          taskId={query.task}
          details={details}
          members={members}
          closePath={boardPath(team.id, { ...query, task: undefined })}
        />
      )}
    </AppShell>
  );
}
