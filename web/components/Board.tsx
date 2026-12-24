/**
 * @see https://swr.vercel.app/docs/mutation
 * @see https://lucide.dev/guide/packages/lucide-react
 */
"use client";

import { Menu, Plus, Search, UserPlus } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import useSWR from "swr";
import { Avatar } from "@/components/Avatar";
import { Key } from "@/components/Key";
import { TaskColumn } from "@/components/TaskColumn";
import { TaskComposer } from "@/components/TaskComposer";
import { TaskDialog } from "@/components/TaskDialog";
import { UndoNotice } from "@/components/UndoNotice";
import { ApiError, load, send } from "@/lib/api";
import { type AppMessages, errorText } from "@/lib/messages";
import {
  type Member,
  memberName,
  type Status,
  STATUSES,
  type Team,
} from "@/lib/types";
import { UI_FIELD, UI_ICON, UI_PRIMARY, UI_SECONDARY } from "@/lib/ui";
import { focusTask, useBoardKeys } from "@/lib/use-board-keys";
import { useDebounced } from "@/lib/use-debounced";
import { useRemoval } from "@/lib/use-removal";
import { useTasks } from "@/lib/use-tasks";

/** Pause in typing after which the search starts, in milliseconds. */
const SEARCH_DELAY = 250;

/** Largest number of avatars in the header. */
const MAX_AVATARS = 4;

/** Properties of the board. */
interface BoardProps {
  team: Team;
  /** Identifier of the open task. */
  taskId: string | null;
  accountId: string;
  locale: string;
  texts: AppMessages;
  onOpenTask: (taskId: string | null) => void;
  /** Moves the focus to the list of teams. */
  onSelectTeam: () => void;
  /** Opens the window with the members of the team. */
  onOpenTeam: () => void;
  /** Opens the side panel on narrow screens. */
  onOpenMenu: () => void;
  onHelp: () => void;
  /** Menu of the account. */
  children: ReactNode;
}

/** Tasks of a team in three columns with the search and the form of a new task. */
export function Board({
  team,
  taskId,
  accountId,
  locale,
  texts,
  onOpenTask,
  onSelectTeam,
  onOpenTeam,
  onOpenMenu,
  onHelp,
  children,
}: BoardProps) {
  const teamId = team.id;
  const [search, setSearch] = useState("");
  const [isMine, setIsMine] = useState(false);
  const [notice, setNotice] = useState("");
  const [composing, setComposing] = useState<Status | null>(null);
  const [moved, setMoved] = useState<{ id: string } | null>(null);
  const searchField = useRef<HTMLInputElement>(null);

  const filter = {
    teamId,
    query: useDebounced(search.trim(), SEARCH_DELAY),
    assigneeId: isMine ? accountId : null,
  };
  const removal = useRemoval((error) => {
    if (error) {
      setNotice(errorText(texts, error instanceof ApiError ? error.code : ""));
    }
    void refresh();
  });
  const lists = [
    useTasks({ ...filter, status: "todo" }),
    useTasks({ ...filter, status: "doing" }),
    useTasks({ ...filter, status: "done" }),
  ].map((list) => ({
    ...list,
    tasks: list.tasks.filter(({ id }) => !removal.hidden.has(id)),
  }));
  const { data: members = [] } = useSWR<Member[]>(
    `/api/teams/${teamId}/members`,
    load,
  );

  /** Loads all columns again. */
  const refresh = () => Promise.all(lists.map((list) => list.refresh()));

  const create = async (title: string, status: Status) => {
    await send("POST", `/api/teams/${teamId}/tasks`, {
      title,
      status,
      assigneeId: filter.assigneeId,
    });
    setSearch("");
    await refresh();
  };

  const move = async (id: string, status: Status) => {
    setNotice("");
    try {
      await send("PATCH", `/api/teams/${teamId}/tasks/${id}`, { status });
    } catch (error) {
      setNotice(errorText(texts, error instanceof ApiError ? error.code : ""));
    }
    await refresh();
  };

  /** Moves a task to an adjacent column and keeps the focus on it. */
  const step = async (id: string, columns: number) => {
    const index = lists.findIndex(({ tasks }) =>
      tasks.some((task) => task.id === id),
    );
    const status = STATUSES[index + columns];
    if (index !== -1 && status) {
      await move(id, status);
      setMoved({ id });
    }
  };

  /** Removes a task and moves the focus to the adjacent card. */
  const remove = (id: string) => {
    const tasks = lists.find((list) =>
      list.tasks.some((task) => task.id === id),
    )?.tasks;
    const index = tasks?.findIndex((task) => task.id === id) ?? -1;
    const adjacent = tasks?.[index + 1] ?? tasks?.[index - 1];
    setNotice("");
    removal.remove({
      id,
      name: tasks?.[index]?.title ?? texts.task,
      path: `/api/teams/${teamId}/tasks/${id}`,
    });
    if (adjacent) {
      setMoved({ id: adjacent.id });
    }
  };

  /** Shows the removed task again and moves the focus to it. */
  const undo = () => {
    if (removal.pending) {
      setMoved({ id: removal.pending.id });
      removal.undo();
    }
  };

  useEffect(() => {
    if (moved) {
      focusTask(moved.id);
    }
  }, [moved]);

  useBoardKeys({
    onNew: () => setComposing("todo"),
    onSearch: () => searchField.current?.focus(),
    onTeam: onSelectTeam,
    onToggleMine: () => setIsMine(!isMine),
    onHelp,
    onMove: step,
    onOpen: onOpenTask,
    onRemove: remove,
    onUndo: undo,
  });

  /** Clears the search and leaves the field, so that the keys of the board work again. */
  const leave = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setSearch("");
      event.currentTarget.blur();
    }
  };

  return (
    <main className="flex min-w-0 flex-1 flex-col">
      <header className="@container shrink-0 border-b border-line/70">
        <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 md:h-bar md:flex-nowrap md:py-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={texts.teams}
            className={`-ml-1.5 lg:hidden ${UI_ICON}`}
          >
            <Menu aria-hidden className="size-5" />
          </button>
          <h1 className="max-w-80 min-w-0 truncate text-base">{team.name}</h1>
          <button
            type="button"
            onClick={onOpenTeam}
            aria-label={texts.members}
            title={texts.members}
            className="mr-auto flex h-control shrink-0 items-center gap-2 rounded-control px-1.5 text-muted outline-none hover:bg-hover hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30"
          >
            <span className="flex -space-x-0.5 md:hidden @min-[68rem]:flex">
              {members.slice(0, MAX_AVATARS).map((member) => (
                <Avatar
                  key={member.userId}
                  isMe={member.userId === accountId}
                  name={memberName(member)}
                  className="ring-2 ring-background"
                />
              ))}
            </span>
            {members.length > MAX_AVATARS && (
              <span className="md:hidden @min-[68rem]:inline">
                +{members.length - MAX_AVATARS}
              </span>
            )}
            <UserPlus aria-hidden className="size-4" />
          </button>
          <div className="flex items-center gap-2 max-md:order-last max-md:w-full md:contents">
            <label className="relative flex min-w-24 items-center max-md:flex-1 md:w-72 md:shrink-9999">
              <Search
                aria-hidden
                className="pointer-events-none absolute left-2.5 size-4 text-muted"
              />
              <input
                ref={searchField}
                type="search"
                onKeyDown={leave}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={texts.search}
                aria-label={texts.search}
                maxLength={200}
                className={`peer pl-8.5 ${UI_FIELD}`}
              />
              <span className="pointer-events-none absolute right-2.5 @max-4xl:hidden peer-focus:hidden peer-[:not(:placeholder-shown)]:hidden">
                <Key>⌘K</Key>
              </span>
            </label>
            <button
              type="button"
              aria-pressed={isMine}
              onClick={() => setIsMine(!isMine)}
              className={`aria-pressed:border-foreground aria-pressed:bg-hover ${UI_SECONDARY}`}
            >
              {texts.mine}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setComposing("todo")}
            aria-label={texts.newTask}
            className={UI_PRIMARY}
          >
            <Plus aria-hidden className="size-4" />
            <span className="max-sm:hidden">{texts.newTask}</span>
            <span className="@max-4xl:hidden">
              <Key>N</Key>
            </span>
          </button>
          {children}
        </div>
      </header>

      {notice && (
        <p role="alert" className="px-4 pt-3 text-danger">
          {notice}
        </p>
      )}

      <div className="grid min-h-0 flex-1 snap-x snap-mandatory scroll-px-4 auto-cols-[86%] grid-flow-col gap-3 overflow-x-auto p-4 sm:auto-cols-[minmax(14rem,1fr)] sm:snap-none">
        {lists.map((list) => (
          <TaskColumn
            key={list.status}
            teamId={teamId}
            list={list}
            members={members}
            accountId={accountId}
            texts={texts}
            isFiltered={Boolean(filter.query || isMine)}
            composer={
              composing === list.status && (
                <TaskComposer
                  texts={texts}
                  onCreate={(title) => create(title, list.status)}
                  onClose={() => setComposing(null)}
                />
              )
            }
            onCompose={() => setComposing(list.status)}
            onOpen={onOpenTask}
            onDropTask={(id) => move(id, list.status)}
          />
        ))}
      </div>

      {removal.pending && !taskId && (
        <UndoNotice name={removal.pending.name} texts={texts} onUndo={undo} />
      )}

      {taskId && (
        <TaskDialog
          key={taskId}
          teamId={teamId}
          taskId={taskId}
          members={members}
          locale={locale}
          texts={texts}
          onChange={() => void refresh()}
          onRemove={() => {
            onOpenTask(null);
            remove(taskId);
          }}
          onClose={() => onOpenTask(null)}
        />
      )}
    </main>
  );
}
