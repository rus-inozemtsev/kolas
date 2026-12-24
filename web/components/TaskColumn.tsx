/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
"use client";

import { Plus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Key } from "@/components/Key";
import { StatusIcon } from "@/components/StatusIcon";
import { TASK_TYPE, TaskCard } from "@/components/TaskCard";
import type { AppMessages } from "@/lib/messages";
import type { Member, Status } from "@/lib/types";
import { UI_ICON, UI_SECONDARY } from "@/lib/ui";
import type { TaskList } from "@/lib/use-tasks";

/** Name of the text of an empty column for each status. */
const EMPTY_TEXTS = {
  todo: "emptyTodo",
  doing: "emptyDoing",
  done: "emptyDone",
} as const satisfies Record<Status, keyof AppMessages>;

/** Properties of the column. */
interface TaskColumnProps {
  teamId: string;
  list: TaskList;
  members: Member[];
  accountId: string;
  texts: AppMessages;
  /** Tells whether the tasks are limited by the search or the assignee. */
  isFiltered: boolean;
  /** Form of a new task, if it is open in this column. */
  composer: ReactNode;
  onCompose: () => void;
  onOpen: (taskId: string) => void;
  onDropTask: (taskId: string) => void;
}

/** Column with the tasks of one status. It accepts tasks dragged from the other columns. */
export function TaskColumn({
  teamId,
  list,
  members,
  accountId,
  texts,
  isFiltered,
  composer,
  onCompose,
  onOpen,
  onDropTask,
}: TaskColumnProps) {
  const [isTarget, setIsTarget] = useState(false);
  const { status, tasks } = list;
  const addLabel = `${texts.addTask}: ${texts[status]}`;
  return (
    <section
      data-column={status}
      aria-label={texts[status]}
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes(TASK_TYPE)) {
          event.preventDefault();
          setIsTarget(true);
        }
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsTarget(false);
        }
      }}
      onDrop={(event) => {
        setIsTarget(false);
        const id = event.dataTransfer.getData(TASK_TYPE);
        if (id) {
          event.preventDefault();
          onDropTask(id);
        }
      }}
      className={`relative flex min-h-0 min-w-0 snap-start flex-col rounded-panel ${isTarget ? "bg-line/50 ring-2 ring-foreground/30 ring-inset" : "bg-hover/50"}`}
    >
      <div className="flex h-11 shrink-0 items-center gap-2 pr-1.5 pl-3.5">
        <StatusIcon status={status} />
        <h2 className="text-sm tracking-normal">{texts[status]}</h2>
        {tasks.length > 0 && (
          <span className="text-muted tabular-nums">
            {tasks.length}
            {list.hasMore && "+"}
          </span>
        )}
        <button
          type="button"
          onClick={onCompose}
          aria-label={addLabel}
          title={addLabel}
          className={`ml-auto ${UI_ICON}`}
        >
          <Plus aria-hidden className="size-4" />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pt-0.5 pb-2">
        {composer}
        {tasks.length > 0 && (
          <ul className="flex flex-col gap-2">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                teamId={teamId}
                assignee={members.find(
                  ({ userId }) => userId === task.assigneeId,
                )}
                accountId={accountId}
                texts={texts}
                onOpen={onOpen}
              />
            ))}
          </ul>
        )}
        {tasks.length === 0 && list.isLoading && (
          <div role="status" aria-label={texts.loading} className="space-y-2">
            <div className="h-18 animate-pulse rounded-control bg-surface/70" />
            <div className="h-18 animate-pulse rounded-control bg-surface/70" />
          </div>
        )}
        {tasks.length === 0 && !list.isLoading && !composer && (
          <div className="flex flex-col items-start gap-3 rounded-control border border-dashed border-line p-4">
            <p
              role={list.hasError ? "alert" : undefined}
              className={`text-pretty ${list.hasError ? "text-danger" : "text-muted"}`}
            >
              {list.hasError
                ? texts.columnFailed
                : isFiltered
                  ? texts.notFound
                  : texts[EMPTY_TEXTS[status]]}
            </p>
            {list.hasError && (
              <button
                type="button"
                onClick={() => void list.refresh()}
                className={UI_SECONDARY}
              >
                {texts.retry}
              </button>
            )}
            {status === "todo" && !isFiltered && !list.hasError && (
              <button
                type="button"
                onClick={onCompose}
                className={UI_SECONDARY}
              >
                <Plus aria-hidden className="size-4" />
                {texts.addTask}
                <Key>N</Key>
              </button>
            )}
          </div>
        )}
        {list.hasMore && (
          <button
            type="button"
            disabled={list.isValidating}
            onClick={list.showMore}
            className={`self-center ${UI_SECONDARY}`}
          >
            {texts.more}
          </button>
        )}
      </div>
    </section>
  );
}
