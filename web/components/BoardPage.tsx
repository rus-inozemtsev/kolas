/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Plus } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { PHONE_SEARCH_ID } from "@/components/AppShell";
import { BoardEvents } from "@/components/BoardEvents";
import { ColumnTabs } from "@/components/ColumnTabs";
import { PanelHeader } from "@/components/PanelHeader";
import { SearchField } from "@/components/SearchField";
import { TaskColumn } from "@/components/TaskColumn";
import type { Column } from "@/lib/board";
import { type BoardQuery, MINE } from "@/lib/paths";
import { type Member, memberName, type Team } from "@/lib/types";
import { UI_PRIMARY } from "@/lib/ui";

/** Properties of the board. */
interface BoardPageProps {
  team: Team;
  members: Member[];
  columns: Column[];
  query: BoardQuery;
  /** Tells whether the device has received only a part of the tasks. */
  isPartial: boolean;
}

/** Tasks of a team in three columns. */
export function BoardPage({
  team,
  members,
  columns,
  query,
  isPartial,
}: BoardPageProps) {
  const { account, texts } = useApp();
  const assignee =
    query.who === MINE
      ? account.id
      : members.find(({ userId }) => userId === query.who)?.userId;
  const member = members.find(({ userId }) => userId === query.who);
  const title =
    query.who === MINE
      ? texts.myTasks
      : member
        ? memberName(member)
        : texts.allTasks;
  const isFiltered = Boolean(query.q || query.who);
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <PanelHeader team={team} title={title}>
        <button
          type="button"
          data-compose
          data-key="KeyN ⌃⌥KeyN ⌘KeyN"
          className={`max-md:hidden ${UI_PRIMARY}`}
        >
          <Plus aria-hidden className="size-4" />
          {texts.newTask}
          <span aria-hidden className="opacity-50 @max-xl:hidden">
            N
          </span>
        </button>
      </PanelHeader>
      <SearchField
        id={PHONE_SEARCH_ID}
        teamId={team.id}
        label={texts.search}
        query={query.q ?? ""}
        className="mx-4 mb-3 border border-line lg:hidden md:max-lg:mt-3 md:max-lg:mb-0 max-md:not-focus-within:has-placeholder-shown:sr-only"
      />
      <div className="group/board flex min-h-0 flex-1 flex-col">
        <ColumnTabs columns={columns} />
        <div className="grid min-h-0 flex-1 gap-x-4 overflow-x-auto px-4 md:grid-cols-[minmax(15rem,5fr)_minmax(15rem,5fr)_minmax(15rem,4fr)]">
          {columns.map((column) => (
            <TaskColumn
              key={column.status}
              teamId={team.id}
              column={column}
              query={query}
              members={members}
              assigneeId={assignee ?? null}
              isBoardEmpty={
                !isFiltered && columns.every(({ total }) => total === 0)
              }
              isPartial={isPartial}
            />
          ))}
        </div>
      </div>
      <BoardEvents teamId={team.id} />
    </div>
  );
}
