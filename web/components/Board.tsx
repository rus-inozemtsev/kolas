/**
 * @see https://swr.vercel.app/docs/mutation
 */
"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import useSWR from "swr";
import { ActionForm } from "@/components/ActionForm";
import { KeysDialog } from "@/components/KeysDialog";
import { TaskColumn } from "@/components/TaskColumn";
import { TaskDialog } from "@/components/TaskDialog";
import { ApiError, load, send } from "@/lib/api";
import { type AppMessages, errorText } from "@/lib/messages";
import { FIELD, PRIMARY_BUTTON, TEXT_BUTTON } from "@/lib/styles";
import { type Member, type Status, STATUSES } from "@/lib/types";
import { focusTask, useBoardKeys } from "@/lib/use-board-keys";
import { useDebounced } from "@/lib/use-debounced";
import { useTasks } from "@/lib/use-tasks";

/** Pause in typing after which the search starts, in milliseconds. */
const SEARCH_DELAY = 250;

/** Properties of the board. */
interface BoardProps {
  teamId: string;
  /** Identifier of the open task. */
  taskId: string | null;
  accountId: string;
  locale: string;
  texts: AppMessages;
  onOpenTask: (taskId: string | null) => void;
  /** Moves the focus to the list of teams. */
  onSelectTeam: () => void;
}

/** Tasks of a team in three columns with the quick entry and the search. */
export function Board({
  teamId,
  taskId,
  accountId,
  locale,
  texts,
  onOpenTask,
  onSelectTeam,
}: BoardProps) {
  const [search, setSearch] = useState("");
  const [isMine, setIsMine] = useState(false);
  const [notice, setNotice] = useState("");
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [moved, setMoved] = useState<{ id: string } | null>(null);
  const entry = useRef<HTMLInputElement>(null);
  const searchField = useRef<HTMLInputElement>(null);

  const filter = {
    teamId,
    query: useDebounced(search.trim(), SEARCH_DELAY),
    assigneeId: isMine ? accountId : null,
  };
  const lists = [
    useTasks({ ...filter, status: "todo" }),
    useTasks({ ...filter, status: "doing" }),
    useTasks({ ...filter, status: "done" }),
  ];
  const { data: members = [] } = useSWR<Member[]>(
    `/api/teams/${teamId}/members`,
    load,
  );

  /** Loads all columns again. */
  const refresh = () => Promise.all(lists.map((list) => list.refresh()));

  const create = async (data: FormData) => {
    await send("POST", `/api/teams/${teamId}/tasks`, {
      title: data.get("title"),
      assigneeId: filter.assigneeId,
    });
    if (entry.current) {
      entry.current.value = "";
    }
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

  useEffect(() => {
    if (moved) {
      focusTask(moved.id);
    }
  }, [moved]);

  useBoardKeys({
    onNew: () => entry.current?.focus(),
    onSearch: () => searchField.current?.focus(),
    onTeam: onSelectTeam,
    onToggleMine: () => setIsMine(!isMine),
    onHelp: () => setIsHelpOpen(true),
    onMove: step,
  });

  /** Leaves a field, so that the keys of the board work again. */
  const leave = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.currentTarget.blur();
    }
  };

  return (
    <main className="flex flex-col gap-6">
      <ActionForm
        texts={texts}
        className="flex flex-wrap gap-3"
        onSubmit={create}
      >
        {(isPending) => (
          <>
            <input
              ref={entry}
              name="title"
              onKeyDown={leave}
              required
              maxLength={500}
              pattern=".*\S.*"
              autoComplete="off"
              placeholder={texts.newTask}
              aria-label={texts.newTask}
              className={`min-w-0 flex-1 basis-48 ${FIELD}`}
            />
            <button
              type="submit"
              disabled={isPending}
              className={PRIMARY_BUTTON}
            >
              {texts.add}
            </button>
          </>
        )}
      </ActionForm>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <input
          ref={searchField}
          type="search"
          onKeyDown={leave}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={texts.search}
          aria-label={texts.search}
          maxLength={200}
          className={`max-w-xs ${FIELD}`}
        />
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={isMine}
            onChange={(event) => setIsMine(event.target.checked)}
            className="size-4 accent-foreground"
          />
          {texts.mine}
        </label>
        <button
          type="button"
          onClick={() => setIsHelpOpen(true)}
          className={`ml-auto ${TEXT_BUTTON}`}
        >
          {texts.keys}
        </button>
      </div>

      {notice && (
        <p role="status" className="text-danger">
          {notice}
        </p>
      )}

      <div className="grid items-start gap-4 md:grid-cols-3">
        {lists.map((list) => (
          <TaskColumn
            key={list.status}
            teamId={teamId}
            list={list}
            members={members}
            texts={texts}
            onOpen={onOpenTask}
            onDropTask={(id) => move(id, list.status)}
          />
        ))}
      </div>

      {isHelpOpen && (
        <KeysDialog texts={texts} onClose={() => setIsHelpOpen(false)} />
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
          onClose={() => onOpenTask(null)}
        />
      )}
    </main>
  );
}
