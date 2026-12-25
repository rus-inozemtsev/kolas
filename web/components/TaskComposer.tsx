/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/field-sizing
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Plus } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useRef } from "react";
import { useApp } from "@/components/AppContext";
import { createTask } from "@/lib/task-actions";
import { toLine } from "@/lib/text";
import type { Status } from "@/lib/types";

/** Properties of the form of a new task. */
interface TaskComposerProps {
  teamId: string;
  status: Status;
  assigneeId: string | null;
  /** Name of the button that opens the form. */
  label: string;
}

/**
 * Form that writes a new task down in a column.
 *
 * - opens under the title of the column and stays open for the next task
 * - adds the task with Enter and closes with Escape
 */
export function TaskComposer({
  teamId,
  status,
  assigneeId,
  label,
}: TaskComposerProps) {
  const { texts } = useApp();
  const details = useRef<HTMLDetailsElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  const close = () => {
    if (details.current) {
      details.current.open = false;
    }
  };

  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = toLine(field.current?.value ?? "");
    if (title) {
      createTask(teamId, { title, status, assigneeId });
      event.currentTarget.reset();
    }
  };

  const handleKeys = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
    } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <details
      ref={details}
      data-composer
      onToggle={(event) => {
        if (event.currentTarget.open) {
          field.current?.focus();
        }
      }}
      className="shrink-0"
    >
      <summary
        aria-label={label}
        data-hint=""
        className="ui-button ui-button-quiet ui-button-icon absolute top-1.5 right-0 pointer-coarse:top-0.5 phone:hidden cursor-pointer list-none [&::-webkit-details-marker]:hidden"
      >
        <Plus aria-hidden className="size-4" />
      </summary>
      <form
        onSubmit={add}
        className="mb-1.5 flex flex-col gap-2 rounded-control border border-selected-line bg-card p-3"
      >
        <textarea
          ref={field}
          name="title"
          required
          rows={2}
          maxLength={500}
          onKeyDown={handleKeys}
          placeholder={texts.newTask}
          aria-label={texts.newTask}
          className="field-sizing-content w-full resize-none leading-snug outline-none placeholder:text-muted pointer-coarse:text-base"
        />
        <div className="flex gap-2">
          <button type="submit" className="ui-button ui-button-primary">
            {texts.add}
          </button>
          <button
            type="button"
            onClick={close}
            className="ui-button ui-button-secondary"
          >
            {texts.close}
          </button>
        </div>
      </form>
    </details>
  );
}
