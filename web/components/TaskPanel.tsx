/**
 * @see https://nextjs.org/docs/app/getting-started/server-and-client-components
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ArrowLeft, Trash2, X } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { CopyButton } from "@/components/CopyButton";
import { StatusIcon } from "@/components/StatusIcon";
import { TaskFiles } from "@/components/TaskFiles";
import { TaskSelect } from "@/components/TaskSelect";
import { TaskText } from "@/components/TaskText";
import { publicUrl } from "@/lib/env";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { boardPath } from "@/lib/paths";
import { formatSize } from "@/lib/text";
import {
  type Member,
  memberName,
  STATUSES,
  type Task,
  type TaskFile,
} from "@/lib/types";
import { UI_ICON } from "@/lib/ui";

/** Properties of the panel. */
interface TaskPanelProps {
  locale: Locale;
  teamId: string;
  /** Identifier from the address. */
  taskId: string;
  /** Task with its files, or null if it is not available. */
  data: { task: Task; files: TaskFile[] } | null;
  members: Member[];
  accountId: string;
  /** Address of the board without the task. */
  closePath: string;
}

/** Open task next to the board, or on the whole narrow screen. */
export function TaskPanel({
  locale,
  teamId,
  taskId,
  data,
  members,
  accountId,
  closePath,
}: TaskPanelProps) {
  const texts = messages[locale].app;
  const assignee = members.find(
    ({ userId }) => userId === data?.task.assigneeId,
  );
  return (
    <section
      aria-label={texts.task}
      className="flex w-112 shrink-0 flex-col border-line bg-background max-md:fixed max-md:inset-0 max-md:z-30 max-md:w-full max-md:pt-[env(safe-area-inset-top)] max-md:pb-[env(safe-area-inset-bottom)] md:border-l md:bg-transparent"
    >
      <div className="flex h-14 shrink-0 items-center gap-1 px-2 md:h-12 md:pr-3 md:pl-6">
        <Link
          href={closePath}
          scroll={false}
          aria-label={texts.close}
          className={`md:hidden ${UI_ICON}`}
        >
          <ArrowLeft aria-hidden className="size-5" />
        </Link>
        <span className="mr-auto text-[0.8125rem] text-muted tabular-nums">
          {data?.task.number}
        </span>
        {data && (
          <>
            <CopyButton
              value={
                new URL(boardPath(teamId, { task: taskId }), publicUrl()).href
              }
              label={texts.copyLink}
              copiedLabel={texts.copied}
            />
            <button
              type="button"
              data-remove={taskId}
              aria-label={texts.keyDelete}
              title={texts.keyDelete}
              className={`hover:text-danger ${UI_ICON}`}
            >
              <Trash2 aria-hidden className="size-4" />
            </button>
          </>
        )}
        <Link
          href={closePath}
          scroll={false}
          data-close={taskId}
          aria-label={texts.close}
          title={texts.close}
          className={`max-md:hidden ${UI_ICON}`}
        >
          <X aria-hidden className="size-4" />
        </Link>
      </div>
      {data ? (
        <TaskText
          teamId={teamId}
          taskId={taskId}
          title={data.task.title}
          description={data.task.description}
          texts={{
            name: texts.name,
            description: texts.description,
            descriptionHint: texts.descriptionHint,
            saving: texts.saving,
            saved: texts.saved,
            failed: texts.failed,
          }}
          created={`${texts.created} ${new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(data.task.createdAt))}`}
          fields={
            <div className="flex flex-wrap gap-2">
              <TaskSelect
                teamId={teamId}
                taskId={taskId}
                field="status"
                label={texts.status}
                value={data.task.status}
                options={STATUSES.map((status) => [status, texts[status]])}
              >
                <StatusIcon status={data.task.status} />
              </TaskSelect>
              <TaskSelect
                teamId={teamId}
                taskId={taskId}
                field="assigneeId"
                label={texts.assignee}
                value={data.task.assigneeId ?? ""}
                options={[
                  ["", texts.noAssignee],
                  ...members.map((member): [string, string] => [
                    member.userId,
                    memberName(member),
                  ]),
                ]}
              >
                {assignee && (
                  <Avatar
                    name={memberName(assignee)}
                    isMe={assignee.userId === accountId}
                    className="-ml-1.5"
                  />
                )}
              </TaskSelect>
            </div>
          }
        >
          <TaskFiles
            teamId={teamId}
            taskId={taskId}
            files={data.files.map((file) => ({
              ...file,
              sizeText: formatSize(file.size, locale),
            }))}
            texts={{
              files: texts.files,
              addFile: texts.addFile,
              dropFiles: texts.dropFiles,
              uploading: texts.uploading,
              remove: texts.remove,
              removed: texts.removed,
              undo: texts.undo,
              offline: texts.offline,
              fileTooLarge: texts.fileTooLarge,
              inviteInvalid: texts.inviteInvalid,
              taskMissing: texts.taskMissing,
              failed: texts.failed,
            }}
          />
        </TaskText>
      ) : (
        <p className="px-6 py-4 text-muted">{texts.taskMissing}</p>
      )}
    </section>
  );
}
