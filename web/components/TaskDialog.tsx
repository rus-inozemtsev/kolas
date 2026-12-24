/**
 * @see https://swr.vercel.app/docs/data-fetching
 * @see https://lucide.dev/guide/packages/lucide-react
 */
"use client";

import { Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import useSWR from "swr";
import { ActionForm } from "@/components/ActionForm";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Key } from "@/components/Key";
import { Modal, ModalHeader } from "@/components/Modal";
import { StatusIcon } from "@/components/StatusIcon";
import { TaskFiles } from "@/components/TaskFiles";
import { ApiError, load, send } from "@/lib/api";
import { type AppMessages, errorText } from "@/lib/messages";
import { toLine } from "@/lib/text";
import { type Member, memberName, STATUSES, type Task } from "@/lib/types";
import { UI_FIELD, UI_ICON, UI_PRIMARY, UI_SECONDARY } from "@/lib/ui";

/** Properties of the task window. */
interface TaskDialogProps {
  teamId: string;
  taskId: string;
  members: Member[];
  locale: string;
  texts: AppMessages;
  /** Called after a change of the task or its files. */
  onChange: () => void;
  onRemove: () => void;
  onClose: () => void;
}

/** Side window with the fields and the files of a task. */
export function TaskDialog({
  teamId,
  taskId,
  members,
  locale,
  texts,
  onChange,
  onRemove,
  onClose,
}: TaskDialogProps) {
  const path = `/api/teams/${teamId}/tasks/${taskId}`;
  const content = useRef<HTMLDivElement>(null);
  const [isAsking, setIsAsking] = useState(false);
  const { data: task, error } = useSWR<Task>(path, load, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    shouldRetryOnError: false,
  });

  /** Reads the values of the fields. */
  const read = (data: FormData) => ({
    title: toLine(String(data.get("title"))),
    description: String(data.get("description")).replace(/\r\n/g, "\n"),
    status: data.get("status"),
    assigneeId: data.get("assigneeId") || null,
  });

  const save = async (data: FormData) => {
    await send("PATCH", path, read(data));
    onChange();
    onClose();
  };

  /** Closes the window. Asks for a confirmation if there are unsaved changes. */
  const close = () => {
    const form = content.current?.querySelector("form");
    const values = form && read(new FormData(form));
    const isChanged =
      task &&
      values &&
      (values.title !== task.title ||
        values.description !== task.description ||
        values.status !== task.status ||
        values.assigneeId !== task.assigneeId);
    if (isChanged) {
      setIsAsking(true);
    } else {
      onClose();
    }
  };

  return (
    <Modal title={texts.task} variant="right" onClose={close}>
      <ModalHeader closeLabel={texts.close} onClose={close}>
        {texts.task}
        {task && (
          <span className="font-normal text-muted tabular-nums">
            {task.number}
          </span>
        )}
      </ModalHeader>
      {!task && (
        <p className={`p-5 ${error ? "text-danger" : "text-muted"}`}>
          {error
            ? errorText(texts, error instanceof ApiError ? error.code : "")
            : texts.loading}
        </p>
      )}
      {task && (
        <div
          ref={content}
          onKeyDown={(event) => {
            if (event.ctrlKey && event.altKey && event.code === "Backspace") {
              event.preventDefault();
              onRemove();
            }
          }}
          className="flex min-h-0 flex-1 flex-col"
        >
          <ActionForm
            texts={texts}
            className="flex min-h-0 flex-1 flex-col"
            errorClassName="order-1 px-4 pt-3"
            onSubmit={save}
          >
            {(isPending) => (
              <>
                <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto p-4">
                  <textarea
                    name="title"
                    aria-label={texts.name}
                    autoFocus
                    required
                    rows={1}
                    maxLength={500}
                    defaultValue={task.title}
                    onFocus={(event) => {
                      const { length } = event.currentTarget.value;
                      event.currentTarget.setSelectionRange(length, length);
                    }}
                    onChange={(event) =>
                      event.target.setCustomValidity(
                        event.target.value.trim() ? "" : texts.name,
                      )
                    }
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault();
                        event.currentTarget.form?.requestSubmit();
                        event.stopPropagation();
                      }
                    }}
                    className="-mx-2 field-sizing-content shrink-0 resize-none rounded-control px-2 py-1 text-xl leading-snug font-semibold tracking-tight outline-none hover:bg-surface focus-visible:bg-surface focus-visible:ring-1 focus-visible:ring-line"
                  />
                  <div className="grid grid-cols-[6rem_minmax(0,1fr)] sm:grid-cols-[7rem_minmax(0,1fr)] items-center gap-y-4">
                    <span id="status-label" className="text-muted">
                      {texts.status}
                    </span>
                    <div
                      role="radiogroup"
                      aria-labelledby="status-label"
                      className="flex w-fit max-w-full flex-wrap rounded-control bg-hover p-1 sm:gap-1"
                    >
                      {STATUSES.map((status) => (
                        <label
                          key={status}
                          className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 text-muted sm:px-2.5 has-checked:bg-surface has-checked:font-semibold has-checked:text-foreground has-checked:shadow-xs has-focus-visible:ring-2 has-focus-visible:ring-foreground/40"
                        >
                          <input
                            type="radio"
                            name="status"
                            value={status}
                            defaultChecked={status === task.status}
                            className="sr-only"
                          />
                          <span className="max-sm:hidden">
                            <StatusIcon status={status} />
                          </span>
                          {texts[status]}
                        </label>
                      ))}
                    </div>
                    <label htmlFor="assignee" className="text-muted">
                      {texts.assignee}
                    </label>
                    <select
                      key={members.length}
                      id="assignee"
                      name="assigneeId"
                      defaultValue={task.assigneeId ?? ""}
                      className={`max-w-64 ${UI_FIELD}`}
                    >
                      <option value="">{texts.noAssignee}</option>
                      {members.map((member) => (
                        <option key={member.userId} value={member.userId}>
                          {memberName(member)}
                        </option>
                      ))}
                    </select>
                    <span className="text-muted">{texts.created}</span>
                    <time dateTime={task.createdAt}>
                      {new Intl.DateTimeFormat(locale, {
                        dateStyle: "long",
                      }).format(new Date(task.createdAt))}
                    </time>
                  </div>
                  <label className="flex shrink-0 flex-col gap-1.5">
                    <span className="font-semibold">{texts.description}</span>
                    <textarea
                      name="description"
                      rows={6}
                      maxLength={20000}
                      defaultValue={task.description}
                      placeholder={texts.descriptionHint}
                      className="field-sizing-content min-h-32 w-full resize-none rounded-control border border-field bg-surface px-3 py-2.5 leading-relaxed outline-none placeholder:text-muted focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30"
                    />
                  </label>
                  <TaskFiles
                    teamId={teamId}
                    taskId={task.id}
                    locale={locale}
                    texts={texts}
                    onChange={onChange}
                  />
                </div>
                <div className="order-2 flex shrink-0 items-center gap-2 border-t border-line/70 px-4 py-3">
                  <button
                    type="submit"
                    disabled={isPending}
                    className={UI_PRIMARY}
                  >
                    {isPending ? texts.saving : texts.save}
                    <Key>⌘↩</Key>
                  </button>
                  <button
                    type="button"
                    onClick={close}
                    className={UI_SECONDARY}
                  >
                    {texts.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={onRemove}
                    aria-label={texts.remove}
                    title={texts.remove}
                    className={`ml-auto hover:text-danger ${UI_ICON}`}
                  >
                    <Trash2 aria-hidden className="size-4" />
                  </button>
                </div>
              </>
            )}
          </ActionForm>
        </div>
      )}
      {isAsking && (
        <ConfirmDialog
          title={task?.title ?? texts.task}
          text={texts.discardText}
          action={texts.discardAction}
          texts={texts}
          onConfirm={onClose}
          onClose={() => setIsAsking(false)}
        />
      )}
    </Modal>
  );
}
