/**
 * @see https://react.dev/reference/react/useActionState
 */
"use client";

import { type ReactNode, useActionState } from "react";
import type { ActionState } from "@/lib/actions";

/** Properties of the form. */
interface ActionFormProps {
  /** Server action that returns the text of an error. */
  action: (previous: ActionState, form: FormData) => Promise<ActionState>;
  className?: string;
  children: ReactNode;
}

/** Form that shows the error of its action and does not accept a second submission until the first one ends. */
export function ActionForm({ action, className, children }: ActionFormProps) {
  const [state, submit, isPending] = useActionState(action, {});
  return (
    <form action={submit} className={className}>
      <fieldset disabled={isPending} className="contents">
        {children}
      </fieldset>
      {state.error && (
        <p role="alert" className="basis-full text-danger">
          {state.error}
        </p>
      )}
    </form>
  );
}
