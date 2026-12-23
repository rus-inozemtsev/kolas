/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API
 */
"use client";

import { useState } from "react";
import type { AppMessages } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";
import { type Member, memberName } from "@/lib/types";
import type { TaskList } from "@/lib/use-tasks";

/** Type of the data of a dragged task. */
const TASK_TYPE = "application/x-kolas-task";

/** Properties of the column. */
interface TaskColumnProps {
  teamId: string;
  list: TaskList;
  members: Member[];
  texts: AppMessages;
  onOpen: (taskId: string) => void;
  onDropTask: (taskId: string) => void;
}

/** Column with the tasks of one status. It accepts tasks dragged from the other columns. */
export function TaskColumn({
  teamId,
  list,
  members,
  texts,
  onOpen,
  onDropTask,
}: TaskColumnProps) {
  const [isTarget, setIsTarget] = useState(false);
  return (
    <section
      data-column={list.status}
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes(TASK_TYPE)) {
          event.preventDefault();
          setIsTarget(true);
        }
      }}
      onDragLeave={() => setIsTarget(false)}
      onDrop={(event) => {
        setIsTarget(false);
        const id = event.dataTransfer.getData(TASK_TYPE);
        if (id) {
          event.preventDefault();
          onDropTask(id);
        }
      }}
      className={`flex min-w-0 flex-col gap-3 rounded-2xl p-3 ${isTarget ? "bg-line/60" : "bg-hover/60"}`}
    >
      <h2 className="px-1 text-xl">{texts[list.status]}</h2>
      {list.tasks.length > 0 && (
        <ul className="flex flex-col gap-2">
          {list.tasks.map((task) => {
            const assignee = members.find(
              ({ userId }) => userId === task.assigneeId,
            );
            return (
              <li
                key={task.id}
                draggable
                onDragStart={(event) => {
                  event.dataTransfer.setData(TASK_TYPE, task.id);
                  event.dataTransfer.effectAllowed = "move";
                }}
              >
                <a
                  href={`?${new URLSearchParams({ team: teamId, task: task.id })}`}
                  data-task={task.id}
                  draggable={false}
                  onClick={(event) => {
                    if (!event.metaKey && !event.ctrlKey && !event.shiftKey) {
                      event.preventDefault();
                      onOpen(task.id);
                    }
                  }}
                  className="block rounded-xl border border-line bg-white px-3 py-2 outline-none hover:border-foreground/40 focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/20"
                >
                  <span
                    className={`block break-words ${task.status === "done" ? "text-muted line-through" : ""}`}
                  >
                    {task.title}
                  </span>
                  <span className="mt-1 flex gap-3 text-base text-muted">
                    <span>{task.number}</span>
                    {task.fileCount > 0 && (
                      <span>
                        {texts.files}: {task.fileCount}
                      </span>
                    )}
                    {assignee && (
                      <span className="ml-auto min-w-0 truncate">
                        {memberName(assignee)}
                      </span>
                    )}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
      {list.tasks.length === 0 && (
        <p
          className={`px-1 text-base ${list.hasError ? "text-danger" : "text-muted"}`}
        >
          {list.hasError
            ? texts.failed
            : list.isLoading
              ? texts.loading
              : texts.empty}
        </p>
      )}
      {list.hasMore && (
        <button
          type="button"
          disabled={list.isValidating}
          onClick={list.showMore}
          className={`ml-1 self-start ${TEXT_BUTTON}`}
        >
          {texts.more}
        </button>
      )}
    </section>
  );
}
