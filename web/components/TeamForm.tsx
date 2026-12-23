"use client";

import { ActionForm } from "@/components/ActionForm";
import type { AppMessages } from "@/lib/messages";
import { FIELD, PRIMARY_BUTTON } from "@/lib/styles";

/** Properties of the form with the name of a team. */
interface TeamFormProps {
  texts: AppMessages;
  name?: string;
  submitLabel: string;
  onSave: (name: string) => Promise<void>;
}

/** Form that creates or renames a team. */
export function TeamForm({ texts, name, submitLabel, onSave }: TeamFormProps) {
  return (
    <ActionForm
      texts={texts}
      className="flex flex-wrap gap-3"
      onSubmit={(data) => onSave(String(data.get("name")))}
    >
      {(isPending) => (
        <>
          <input
            name="name"
            required
            maxLength={100}
            pattern=".*\S.*"
            defaultValue={name}
            placeholder={texts.name}
            aria-label={texts.name}
            className={`min-w-0 flex-1 basis-48 ${FIELD}`}
          />
          <button type="submit" disabled={isPending} className={PRIMARY_BUTTON}>
            {submitLabel}
          </button>
        </>
      )}
    </ActionForm>
  );
}
