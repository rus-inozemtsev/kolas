/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 * @see https://react.dev/reference/react/useTransition
 */
"use client";

import { type ReactNode, useRef, useState, useTransition } from "react";
import type { ActionState } from "@/lib/actions";
import { UI_DANGER, UI_PRIMARY, UI_SECONDARY } from "@/lib/ui";

/** Properties of the button. */
interface ConfirmButtonProps {
  action: () => Promise<ActionState>;
  /** Title of the question with the name of what disappears. */
  title: string;
  text: string;
  confirmLabel: string;
  cancelLabel: string;
  label?: string;
  className: string;
  children: ReactNode;
}

/** Button that asks a question before an action that cannot be undone. */
export function ConfirmButton({
  action,
  title,
  text,
  confirmLabel,
  cancelLabel,
  label,
  className,
  children,
}: ConfirmButtonProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const run = () =>
    startTransition(async () => {
      const result = await action();
      setError(result?.error);
      if (!result?.error) {
        dialog.current?.close();
      }
    });
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={label}
        title={label}
        className={className}
      >
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        className="m-auto w-[calc(100%-2rem)] max-w-dialog rounded-panel border border-line bg-surface p-5 text-sm text-foreground shadow-xl backdrop:bg-black/40"
      >
        <h2 className="text-base wrap-break-word">{title}</h2>
        <p className="mt-1.5 text-pretty text-muted">{text}</p>
        {error && (
          <p role="alert" className="mt-3 text-danger">
            {error}
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={run}
            className={`${UI_PRIMARY} ${UI_DANGER}`}
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className={UI_SECONDARY}
          >
            {cancelLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
