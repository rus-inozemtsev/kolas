/**
 * @see https://swr.vercel.app/docs/data-fetching
 */
"use client";

import useSWR from "swr";
import { ActionForm } from "@/components/ActionForm";
import { Modal } from "@/components/Modal";
import { TaskFiles } from "@/components/TaskFiles";
import { ApiError, load, send } from "@/lib/api";
import { type AppMessages, errorText } from "@/lib/messages";
import { FIELD, PRIMARY_BUTTON, TEXT_BUTTON } from "@/lib/styles";
import { type Member, memberName, STATUSES, type Task } from "@/lib/types";

/** Properties of the task window. */
interface TaskDialogProps {
  teamId: string;
  taskId: string;
  members: Member[];
  locale: string;
  texts: AppMessages;
  /** Called after a change of the task or its files. */
  onChange: () => void;
  onClose: () => void;
}

/** Window with the fields and the files of a task. */
export function TaskDialog({
  teamId,
  taskId,
  members,
  locale,
  texts,
  onChange,
  onClose,
}: TaskDialogProps) {
  const path = `/api/teams/${teamId}/tasks/${taskId}`;
  const { data: task, error } = useSWR<Task>(path, load, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    shouldRetryOnError: false,
  });

  const save = async (data: FormData) => {
    await send("PATCH", path, {
      title: data.get("title"),
      description: data.get("description"),
      status: data.get("status"),
      assigneeId: data.get("assigneeId") || null,
    });
    onChange();
    onClose();
  };

  const remove = async () => {
    await send("DELETE", path);
    onChange();
    onClose();
  };

  return (
    <Modal title={texts.task} onClose={onClose}>
      <div className="flex flex-col gap-6">
        <div className="flex items-baseline gap-5">
          <h2 className="mr-auto text-2xl">
            {texts.task}
            {task && ` ${task.number}`}
          </h2>
          <button type="button" onClick={onClose} className={TEXT_BUTTON}>
            {texts.close}
          </button>
        </div>
        {!task && (
          <p className={error ? "text-danger" : "text-muted"}>
            {error
              ? errorText(texts, error instanceof ApiError ? error.code : "")
              : texts.loading}
          </p>
        )}
        {task && (
          <>
            <ActionForm
              key={task.id}
              texts={texts}
              className="flex flex-col gap-5"
              onSubmit={save}
            >
              {(isPending) => (
                <>
                  <label className="block space-y-1.5">
                    <span className="block">{texts.name}</span>
                    <input
                      name="title"
                      autoFocus
                      required
                      maxLength={500}
                      pattern=".*\S.*"
                      defaultValue={task.title}
                      className={FIELD}
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="block">{texts.description}</span>
                    <textarea
                      name="description"
                      rows={5}
                      maxLength={20000}
                      defaultValue={task.description}
                      className={FIELD}
                    />
                  </label>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="block space-y-1.5">
                      <span className="block">{texts.status}</span>
                      <select
                        name="status"
                        defaultValue={task.status}
                        className={FIELD}
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {texts[status]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block space-y-1.5">
                      <span className="block">{texts.assignee}</span>
                      <select
                        key={members.length}
                        name="assigneeId"
                        defaultValue={task.assigneeId ?? ""}
                        className={FIELD}
                      >
                        <option value="">{texts.noAssignee}</option>
                        {members.map((member) => (
                          <option key={member.userId} value={member.userId}>
                            {memberName(member)}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={isPending}
                    className={`self-start ${PRIMARY_BUTTON}`}
                  >
                    {texts.save}
                  </button>
                </>
              )}
            </ActionForm>
            <TaskFiles
              teamId={teamId}
              taskId={task.id}
              locale={locale}
              texts={texts}
              onChange={onChange}
            />
            <ActionForm
              texts={texts}
              onSubmit={async () => {
                if (window.confirm(texts.deleteTask)) {
                  await remove();
                }
              }}
            >
              {(isPending) => (
                <button
                  type="submit"
                  disabled={isPending}
                  className={`text-danger ${TEXT_BUTTON}`}
                >
                  {texts.remove}
                </button>
              )}
            </ActionForm>
          </>
        )}
      </div>
    </Modal>
  );
}
