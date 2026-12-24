/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
"use client";

import { AlignLeft, Paperclip } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import type { AppMessages } from "@/lib/messages";
import { type Member, memberName, type TaskItem } from "@/lib/types";

/** Type of the data of a dragged task. */
export const TASK_TYPE = "application/x-kolas-task";

/** Properties of the card. */
interface TaskCardProps {
  task: TaskItem;
  teamId: string;
  assignee?: Member;
  accountId: string;
  texts: AppMessages;
  onOpen: (taskId: string) => void;
}

/** Card of a task in a column. It can be dragged to another column. */
export function TaskCard({
  task,
  teamId,
  assignee,
  accountId,
  texts,
  onOpen,
}: TaskCardProps) {
  return (
    <li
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
        className="flex flex-col gap-2.5 rounded-control border border-line/70 bg-surface p-3 shadow-xs outline-none hover:border-foreground/35 focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30"
      >
        <span
          className={`leading-snug font-medium break-words ${task.status === "done" ? "text-muted" : ""}`}
        >
          {task.title}
        </span>
        <span className="flex h-7 items-center gap-3 text-xs text-muted tabular-nums">
          <span>{task.number}</span>
          {task.description && (
            <AlignLeft
              role="img"
              aria-label={texts.description}
              className="size-3.5"
            />
          )}
          {task.fileCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Paperclip
                role="img"
                aria-label={texts.files}
                className="size-3.5"
              />
              {task.fileCount}
            </span>
          )}
          {assignee && (
            <Avatar
              isMe={assignee.userId === accountId}
              name={memberName(assignee)}
              className="ml-auto"
            />
          )}
        </span>
      </a>
    </li>
  );
}
