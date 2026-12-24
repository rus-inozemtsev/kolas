/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Plus } from "lucide-react";
import { PHONE_SEARCH_ID } from "@/components/AppShell";
import { BoardEvents } from "@/components/BoardEvents";
import { ColumnTabs } from "@/components/ColumnTabs";
import { PanelHeader } from "@/components/PanelHeader";
import { SearchField } from "@/components/SearchField";
import { TaskColumn } from "@/components/TaskColumn";
import type { Column } from "@/lib/board";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { type BoardQuery, MINE } from "@/lib/paths";
import { type Account, type Member, memberName, type Team } from "@/lib/types";
import { UI_PRIMARY } from "@/lib/ui";

/** Properties of the board. */
interface BoardPageProps {
  locale: Locale;
  team: Team;
  account: Account;
  members: Member[];
  columns: Column[];
  query: BoardQuery;
}

/** Tasks of a team in three columns. */
export function BoardPage({
  locale,
  team,
  account,
  members,
  columns,
  query,
}: BoardPageProps) {
  const texts = messages[locale].app;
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
      <PanelHeader locale={locale} team={team} account={account} title={title}>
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
        <ColumnTabs columns={columns} texts={texts} />
        <div className="grid min-h-0 flex-1 gap-x-4 overflow-x-auto px-4 md:grid-cols-[minmax(15rem,5fr)_minmax(15rem,5fr)_minmax(15rem,4fr)]">
          {columns.map((column) => (
            <TaskColumn
              key={column.status}
              teamId={team.id}
              column={column}
              query={query}
              members={members}
              accountId={account.id}
              assigneeId={assignee ?? null}
              isBoardEmpty={
                !isFiltered && columns.every(({ total }) => total === 0)
              }
              texts={texts}
            />
          ))}
        </div>
      </div>
      <BoardEvents
        teamId={team.id}
        texts={{
          failed: texts.failed,
          removed: texts.removed,
          undo: texts.undo,
        }}
      />
    </div>
  );
}
