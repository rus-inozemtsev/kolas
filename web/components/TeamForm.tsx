"use client";

import { type ReactNode, useRef } from "react";
import { ActionForm } from "@/components/ActionForm";
import type { AppMessages } from "@/lib/messages";
import { UI_FIELD, UI_PRIMARY } from "@/lib/ui";

/** Properties of the form with the name of a team. */
interface TeamFormProps {
  texts: AppMessages;
  name?: string;
  submitLabel: string;
  /** Names that fill the field when they are chosen. */
  examples?: string[];
  /** Buttons after the main one. */
  children?: ReactNode;
  onSave: (name: string) => Promise<void>;
}

/** Form that creates or renames a team. */
export function TeamForm({
  texts,
  name,
  submitLabel,
  examples = [],
  children,
  onSave,
}: TeamFormProps) {
  const field = useRef<HTMLInputElement>(null);
  return (
    <ActionForm
      texts={texts}
      className="flex flex-col gap-4"
      onSubmit={(data) => onSave(String(data.get("name")))}
    >
      {(isPending) => (
        <>
          <label className="flex flex-col gap-1.5">
            <span className="font-medium">{texts.name}</span>
            <input
              ref={field}
              name="name"
              required
              autoFocus={name === undefined}
              data-focus={name === undefined || undefined}
              autoComplete="off"
              maxLength={100}
              pattern=".*\S.*"
              defaultValue={name}
              className={UI_FIELD}
            />
          </label>
          {examples.length > 0 && (
            <div className="-mt-2 flex flex-wrap gap-2">
              {examples.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => {
                    if (field.current) {
                      field.current.value = example;
                      field.current.focus();
                    }
                  }}
                  className="rounded-full border border-line px-3 py-1 text-muted outline-none hover:border-foreground/40 hover:text-foreground focus-visible:border-foreground"
                >
                  {example}
                </button>
              ))}
            </div>
          )}
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <button type="submit" disabled={isPending} className={UI_PRIMARY}>
              {submitLabel}
            </button>
            {children}
          </div>
        </>
      )}
    </ActionForm>
  );
}
