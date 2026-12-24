/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { AlignLeft, CloudUpload, Paperclip } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { AppLink } from "@/components/AppLink";
import { Avatar } from "@/components/Avatar";
import { type Member, memberName, type TaskItem } from "@/lib/types";

/** Properties of the card. */
interface TaskCardProps {
  task: TaskItem;
  /** Address of the board with the open task. */
  href: string;
  isOpen: boolean;
  assignee?: Member;
}

/** Card of a task in a column. The attributes let the board select, move and delete it. */
export function TaskCard({ task, href, isOpen, assignee }: TaskCardProps) {
  const { account, texts } = useApp();
  const isDone = task.status === "done";
  const isDescribed = task.status === "doing" && task.description;
  return (
    <li data-card={task.id}>
      <AppLink
        href={href}
        draggable
        data-task={task.id}
        aria-current={isOpen ? "true" : undefined}
        className="block rounded-control border border-line bg-card p-3 outline-none [content-visibility:auto] hover:border-field focus:border-selected-line focus:bg-selected focus-visible:ring-3 focus-visible:ring-foreground/30 aria-[current]:border-selected-line aria-[current]:bg-selected data-moving:opacity-50"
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
              isMe={assignee.userId === account.id}
              className="-my-0.5"
            />
          )}
        </span>
        {isDescribed && (
          <span className="mt-1.5 line-clamp-2 text-xs leading-snug text-muted">
            {task.description}
          </span>
        )}
        <span className="mt-2 flex h-4 items-center gap-2.5 text-xs text-faint tabular-nums">
          {task.number ?? (
            <CloudUpload
              role="img"
              aria-label={texts.notSent}
              className="size-3.5"
            />
          )}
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
      </AppLink>
    </li>
  );
}
