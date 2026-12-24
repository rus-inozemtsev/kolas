/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { AlignLeft, Paperclip } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import type { AppMessages } from "@/lib/messages";
import { type Member, memberName, type TaskItem } from "@/lib/types";

/** Properties of the card. */
interface TaskCardProps {
  task: TaskItem;
  /** Address of the board with the open task. */
  href: string;
  isOpen: boolean;
  assignee?: Member;
  accountId: string;
  texts: AppMessages;
}

/** Card of a task in a column. The attributes let the board select, move and delete it. */
export function TaskCard({
  task,
  href,
  isOpen,
  assignee,
  accountId,
  texts,
}: TaskCardProps) {
  const isDone = task.status === "done";
  const isDescribed = task.status === "doing" && task.description;
  return (
    <li data-card={task.id}>
      <Link
        href={href}
        scroll={false}
        prefetch={false}
        draggable
        data-task={task.id}
        aria-current={isOpen ? "true" : undefined}
        className="block rounded-control border border-line bg-card p-3 outline-none [content-visibility:auto] hover:border-field focus:border-selected-line focus:bg-selected aria-[current]:border-selected-line aria-[current]:bg-selected data-moving:opacity-50"
      >
        <span className="flex gap-3">
          <span
            data-title
            className={`min-w-0 flex-1 leading-snug text-pretty wrap-break-word ${isDone ? "text-muted" : "font-medium"}`}
          >
            {task.title}
          </span>
          {assignee && (
            <Avatar
              name={memberName(assignee)}
              isMe={assignee.userId === accountId}
            />
          )}
        </span>
        {isDescribed && (
          <span className="mt-1.5 line-clamp-2 text-[0.8125rem] leading-snug text-muted">
            {task.description}
          </span>
        )}
        <span className="mt-2 flex h-4 items-center gap-2.5 text-xs text-faint tabular-nums">
          {task.number}
          {task.description && !isDescribed && (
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
                className="size-3"
              />
              {task.fileCount}
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}
