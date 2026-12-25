/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ArrowLeft, Trash2, X } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { AppLink } from "@/components/AppLink";
import { Avatar } from "@/components/Avatar";
import { CopyButton } from "@/components/CopyButton";
import { StatusIcon } from "@/components/StatusIcon";
import { TaskFiles } from "@/components/TaskFiles";
import { TaskSelect } from "@/components/TaskSelect";
import { TaskText } from "@/components/TaskText";
import type { TaskDetails } from "@/lib/board";
import { boardPath } from "@/lib/paths";
import { siteUrl } from "@/lib/platform";
import { updateTask } from "@/lib/task-actions";
import { type Member, memberName, type Status, STATUSES } from "@/lib/types";

/** Properties of the panel. */
interface TaskPanelProps {
  teamId: string;
  /** Identifier from the address. */
  taskId: string;
  /** Task with its files, or null if it is not available. */
  details: TaskDetails | null;
  members: Member[];
  /** Address of the board without the task. */
  closePath: string;
}

/** Open task next to the board, over the board in a narrow content area, or on the whole narrow screen. */
export function TaskPanel({
  teamId,
  taskId,
  details,
  members,
  closePath,
}: TaskPanelProps) {
  const { account, texts } = useApp();
  const task = details?.task;
  const assignee = members.find(({ userId }) => userId === task?.assigneeId);
  return (
    <section
      data-task-panel
      aria-label={texts.task}
      className="flex w-80 shrink-0 flex-col xl:w-112 border-line bg-background phone:fixed phone:inset-0 phone:z-30 phone:w-full phone:pt-[env(safe-area-inset-top)] phone:pb-[env(safe-area-inset-bottom)] phone:bg-linear-to-b phone:from-panel phone:to-panel wide:border-l wide:bg-transparent wide:@max-xl/work:absolute wide:@max-xl/work:inset-0 wide:@max-xl/work:z-10 wide:@max-xl/work:w-full wide:@max-xl/work:border-l-0 wide:@max-xl/work:bg-background wide:@max-xl/work:bg-linear-to-b wide:@max-xl/work:from-panel wide:@max-xl/work:to-panel"
    >
      <div className="flex shrink-0 items-center gap-1 border-line phone:h-bar phone:px-2 wide:h-11 wide:border-b wide:pr-1 wide:pl-4">
        <AppLink
          href={closePath}
          aria-label={texts.close}
          className="ui-button ui-button-quiet ui-button-icon wide:hidden"
        >
          <ArrowLeft aria-hidden className="size-5" />
        </AppLink>
        <span className="mr-auto text-sm text-muted tabular-nums">
          {task && (task.number ?? texts.notSent)}
        </span>
        {task && (
          <>
            <CopyButton
              value={() => siteUrl(boardPath(teamId, { task: taskId }))}
              label={texts.copyLink}
              copiedLabel={texts.copied}
            />
            <button
              type="button"
              data-remove={taskId}
              aria-label={texts.keyDelete}
              data-hint="⌃⌥⌫"
              className="ui-button ui-button-quiet ui-button-icon hover:text-danger"
            >
              <Trash2 aria-hidden className="size-4" />
            </button>
          </>
        )}
        <AppLink
          href={closePath}
          data-close={taskId}
          aria-label={texts.close}
          data-hint="Esc"
          className="ui-button ui-button-quiet ui-button-icon phone:hidden"
        >
          <X aria-hidden className="size-4" />
        </AppLink>
      </div>
      {details && task ? (
        <TaskText
          teamId={teamId}
          task={task}
          fields={
            <div className="flex flex-wrap gap-2">
              <TaskSelect
                label={texts.status}
                value={task.status}
                options={STATUSES.map((status) => [status, texts[status]])}
                onChange={(status) =>
                  updateTask(teamId, taskId, { status: status as Status })
                }
              >
                <StatusIcon status={task.status} />
              </TaskSelect>
              <TaskSelect
                label={texts.assignee}
                value={task.assigneeId ?? ""}
                options={[
                  ["", texts.noAssignee],
                  ...members.map((member): [string, string] => [
                    member.userId,
                    memberName(member),
                  ]),
                ]}
                onChange={(userId) =>
                  updateTask(teamId, taskId, { assigneeId: userId || null })
                }
              >
                {assignee && (
                  <Avatar
                    name={memberName(assignee)}
                    isMe={assignee.userId === account.id}
                    className="-ml-1.5"
                  />
                )}
              </TaskSelect>
            </div>
          }
        >
          <TaskFiles teamId={teamId} taskId={taskId} files={details.files} />
        </TaskText>
      ) : (
        <p className="p-4 text-muted">{texts.taskMissing}</p>
      )}
    </section>
  );
}
