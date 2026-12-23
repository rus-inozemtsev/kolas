/**
 * @see https://swr.vercel.app/docs/mutation
 */
"use client";

import { useRef, useState } from "react";
import useSWR from "swr";
import { ActionForm } from "@/components/ActionForm";
import { TaskColumn } from "@/components/TaskColumn";
import { TaskDialog } from "@/components/TaskDialog";
import { ApiError, load, send } from "@/lib/api";
import { type AppMessages, errorText } from "@/lib/messages";
import { FIELD, PRIMARY_BUTTON } from "@/lib/styles";
import type { Member, Status } from "@/lib/types";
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
}

/** Tasks of a team in three columns with the quick entry and the search. */
export function Board({
  teamId,
  taskId,
  accountId,
  locale,
  texts,
  onOpenTask,
}: BoardProps) {
  const [search, setSearch] = useState("");
  const [isMine, setIsMine] = useState(false);
  const [notice, setNotice] = useState("");
  const entry = useRef<HTMLInputElement>(null);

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
          type="search"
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
