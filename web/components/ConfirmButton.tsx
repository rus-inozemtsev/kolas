/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 * @see https://react.dev/reference/react/useTransition
 */
import { type ReactNode, useRef, useState, useTransition } from "react";
import type { ActionState } from "@/lib/team-actions";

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
        data-hint={label && ""}
        className={className}
      >
        {children}
      </button>
      <dialog ref={dialog} aria-label={title} className="ui-dialog">
        <h2 className="ui-dialog-title wrap-break-word">{title}</h2>
        <p className="text-pretty text-muted">{text}</p>
        {error && (
          <p role="alert" className="ui-error mt-3">
            {error}
          </p>
        )}
        <div className="ui-dialog-buttons">
          <button
            type="button"
            disabled={isPending}
            onClick={run}
            className="ui-button ui-button-danger"
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="ui-button ui-button-secondary"
          >
            {cancelLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
