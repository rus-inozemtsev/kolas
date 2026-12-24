/**
 * @see https://react.dev/reference/react/useActionState
 */
"use client";

import { type ReactNode, startTransition, useActionState } from "react";
import { ApiError } from "@/lib/api";
import { type AppMessages, errorText } from "@/lib/messages";

/** Properties of the form. */
interface ActionFormProps {
  texts: AppMessages;
  className?: string;
  errorClassName?: string;
  onSubmit: (data: FormData) => Promise<void>;
  /** Contents of the form. The argument tells whether a submission is in progress. */
  children: (isPending: boolean) => ReactNode;
}

/** Form that shows the error of a failed submission. Enter with Command or Control submits it from any field. */
export function ActionForm({
  texts,
  className,
  errorClassName = "basis-full",
  onSubmit,
  children,
}: ActionFormProps) {
  const [error, submit, isPending] = useActionState<string | null, FormData>(
    async (_previous, data) => {
      try {
        await onSubmit(data);
        return null;
      } catch (cause) {
        return errorText(texts, cause instanceof ApiError ? cause.code : "");
      }
    },
    null,
  );
  return (
    <form
      className={className}
      onKeyDown={(event) => {
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          if (!isPending) {
            event.currentTarget.requestSubmit();
          }
        }
      }}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => submit(data));
      }}
    >
      {children(isPending)}
      {error && (
        <p role="alert" className={`text-danger ${errorClassName}`}>
          {error}
        </p>
      )}
    </form>
  );
}
