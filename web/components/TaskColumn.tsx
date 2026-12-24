/**
 * @see https://nextjs.org/docs/app/api-reference/components/link
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Plus } from "lucide-react";
import Link from "next/link";
import { Stage } from "@/components/Stage";
import { StatusIcon } from "@/components/StatusIcon";
import { TaskCard } from "@/components/TaskCard";
import { TaskComposer } from "@/components/TaskComposer";
import { createTask } from "@/lib/actions";
import { type Column, COLUMN_STEP } from "@/lib/board";
import type { AppMessages } from "@/lib/messages";
import { type BoardQuery, boardPath } from "@/lib/paths";
import type { Member, Status } from "@/lib/types";
import { UI_PRIMARY, UI_SECONDARY } from "@/lib/ui";

/** Name of the text of an empty column for each status. */
const EMPTY_TEXTS = {
  todo: "emptyTodo",
  doing: "emptyDoing",
  done: "emptyDone",
} as const satisfies Record<Status, keyof AppMessages>;

/** Styles that show a column on a narrow screen when its tab is selected. */
const TAB_STYLES: Record<Status, string> = {
  todo: "max-md:group-has-[#tab-todo:checked]/board:flex",
  doing: "max-md:group-has-[#tab-doing:checked]/board:flex",
  done: "max-md:group-has-[#tab-done:checked]/board:flex",
};

/** Properties of the column. */
interface TaskColumnProps {
  teamId: string;
  column: Column;
  query: BoardQuery;
  members: Member[];
  accountId: string;
  /** User who gets the new tasks of the column. */
  assigneeId: string | null;
  /** Tells whether the whole board has no tasks. */
  isBoardEmpty: boolean;
  texts: AppMessages;
}

/** Column with the tasks of one status. */
export function TaskColumn({
  teamId,
  column: { status, items, total, hasMore, limit },
  query,
  members,
  accountId,
  assigneeId,
  isBoardEmpty,
  texts,
}: TaskColumnProps) {
  const isFiltered = Boolean(query.q || query.who);
  return (
    <section
      data-column={status}
      aria-label={texts[status]}
      className={`relative min-h-0 min-w-0 flex-col rounded-control max-md:hidden data-target:bg-hover md:flex ${TAB_STYLES[status]}`}
    >
      <h2 className="flex h-12 shrink-0 items-center gap-2 text-[0.8125rem] font-medium tracking-normal max-md:sr-only">
        <StatusIcon status={status} />
        {texts[status]}
        {total > 0 && (
          <span className="font-normal text-faint tabular-nums">{total}</span>
        )}
      </h2>
      <div className="-m-1 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-1 pb-4 [scrollbar-width:thin]">
        <TaskComposer
          action={createTask.bind(null, teamId, status, assigneeId)}
          texts={{ newTask: texts.newTask, add: texts.add, close: texts.close }}
          label={`${texts.addTask}: ${texts[status]}`}
        >
          <Plus aria-hidden className="size-4" />
        </TaskComposer>
        {items.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {items.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                href={boardPath(teamId, { ...query, task: task.id })}
                isOpen={task.id === query.task}
                assignee={members.find(
                  ({ userId }) => userId === task.assigneeId,
                )}
                accountId={accountId}
                texts={texts}
              />
            ))}
          </ul>
        )}
        {items.length === 0 && (
          <div className="flex min-h-0 flex-1 flex-col items-start gap-4">
            <p className="max-w-60 text-pretty text-muted">
              {isFiltered ? texts.notFound : texts[EMPTY_TEXTS[status]]}
            </p>
            {isBoardEmpty && status === "todo" && (
              <button type="button" data-compose className={UI_PRIMARY}>
                <Plus aria-hidden className="size-4" />
                {texts.newTask}
              </button>
            )}
            {isBoardEmpty && (
              <span className="mt-auto flex min-h-0 items-end">
                <Stage status={status} />
              </span>
            )}
          </div>
        )}
        {hasMore && (
          <Link
            href={boardPath(teamId, {
              ...query,
              [status]: String(limit + COLUMN_STEP),
            })}
            scroll={false}
            prefetch={false}
            replace
            className={`mt-3 self-start ${UI_SECONDARY}`}
          >
            {texts.more}
          </Link>
        )}
      </div>
    </section>
  );
}
