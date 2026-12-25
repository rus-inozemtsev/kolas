import { useApp } from "@/components/AppContext";
import { PHONE_SEARCH_ID } from "@/components/AppShell";
import { BoardEvents } from "@/components/BoardEvents";
import { ColumnTabs } from "@/components/ColumnTabs";
import { SearchField } from "@/components/SearchField";
import { TaskColumn } from "@/components/TaskColumn";
import type { Column } from "@/lib/board";
import { type BoardQuery, MINE } from "@/lib/paths";
import type { Member, Team } from "@/lib/types";

/** Properties of the board. */
interface BoardPageProps {
  team: Team;
  members: Member[];
  columns: Column[];
  query: BoardQuery;
  /** Tells whether the whole board has no tasks. */
  isBoardEmpty: boolean;
  /** Tells whether the device has received only a part of the tasks. */
  isPartial: boolean;
}

/** Tasks of a team in three columns. */
export function BoardPage({
  team,
  members,
  columns,
  query,
  isBoardEmpty,
  isPartial,
}: BoardPageProps) {
  const { account, texts } = useApp();
  const assignee =
    query.who === MINE
      ? account.id
      : members.find(({ userId }) => userId === query.who)?.userId;
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <SearchField
        id={PHONE_SEARCH_ID}
        teamId={team.id}
        label={texts.search}
        query={query.q ?? ""}
        className="mx-4 mt-3 border border-line wide:hidden not-focus-within:has-placeholder-shown:sr-only"
      />
      <div className="group/board flex min-h-0 flex-1 flex-col">
        <ColumnTabs columns={columns} />
        <div className="grid min-h-0 flex-1 gap-x-4 overflow-x-auto px-4 wide:grid-cols-[minmax(14rem,5fr)_minmax(14rem,5fr)_minmax(14rem,4fr)]">
          {columns.map((column) => (
            <TaskColumn
              key={column.status}
              teamId={team.id}
              column={column}
              query={query}
              members={members}
              assigneeId={assignee ?? null}
              isBoardEmpty={isBoardEmpty}
              isPartial={isPartial}
            />
          ))}
        </div>
      </div>
      <BoardEvents teamId={team.id} />
    </div>
  );
}
