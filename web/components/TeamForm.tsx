import type { ReactNode } from "react";
import { ActionForm } from "@/components/ActionForm";
import type { ActionState } from "@/lib/team-actions";
import { UI_FIELD, UI_PRIMARY } from "@/lib/ui";

/** Properties of the form with the name of a team. */
interface TeamFormProps {
  action: (previous: ActionState, form: FormData) => Promise<ActionState>;
  label: string;
  submitLabel: string;
  name?: string;
  /** Names that the field offers. */
  examples?: string[];
  /** Buttons after the main one. */
  children?: ReactNode;
}

/** Form that creates or renames a team. */
export function TeamForm({
  action,
  label,
  submitLabel,
  name,
  examples = [],
  children,
}: TeamFormProps) {
  return (
    <ActionForm action={action} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5">
        <span className="font-medium">{label}</span>
        <input
          key={name}
          name="name"
          required
          autoFocus={name === undefined}
          autoComplete="off"
          maxLength={100}
          pattern=".*\S.*"
          defaultValue={name}
          placeholder={examples.join(", ")}
          className={UI_FIELD}
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" className={UI_PRIMARY}>
          {submitLabel}
        </button>
        {children}
      </div>
    </ActionForm>
  );
}
