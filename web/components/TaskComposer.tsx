/**
 * @see https://react.dev/reference/react/useActionState
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/field-sizing
 */
"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  useActionState,
  useRef,
} from "react";
import type { ActionState } from "@/lib/actions";
import { UI_ICON, UI_PRIMARY, UI_SECONDARY } from "@/lib/ui";

/** Properties of the form of a new task. */
interface TaskComposerProps {
  action: (previous: ActionState, form: FormData) => Promise<ActionState>;
  texts: { newTask: string; add: string; close: string };
  /** Name of the button that opens the form. */
  label: string;
  /** Icon of the button. */
  children: ReactNode;
}

/**
 * Form that writes a new task down in a column.
 *
 * - opens under the title of the column and stays open for the next task
 * - adds the task with Enter and closes with Escape
 */
export function TaskComposer({
  action,
  texts,
  label,
  children,
}: TaskComposerProps) {
  const details = useRef<HTMLDetailsElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const [state, submit, isPending] = useActionState(action, {});

  const close = () => {
    if (details.current) {
      details.current.open = false;
    }
  };

  const handleKeys = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
    } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (!isPending) {
        event.currentTarget.form?.requestSubmit();
      }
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
        title={label}
        className={`absolute top-2 right-0 cursor-pointer list-none [&::-webkit-details-marker]:hidden ${UI_ICON}`}
      >
        {children}
      </summary>
      <form
        action={submit}
        className="mb-1.5 flex flex-col gap-2 rounded-control border border-selected-line bg-card p-3"
      >
        <textarea
          ref={field}
          name="title"
          required
          rows={2}
          maxLength={500}
          defaultValue={state.error && state.value}
          onKeyDown={handleKeys}
          placeholder={texts.newTask}
          aria-label={texts.newTask}
          className="field-sizing-content w-full resize-none leading-snug outline-none placeholder:text-muted pointer-coarse:text-base"
        />
        {state.error && (
          <p role="alert" className="text-danger">
            {state.error}
          </p>
        )}
        <div className="flex gap-2">
          <button type="submit" disabled={isPending} className={UI_PRIMARY}>
            {texts.add}
          </button>
          <button type="button" onClick={close} className={UI_SECONDARY}>
            {texts.close}
          </button>
        </div>
      </form>
    </details>
  );
}
