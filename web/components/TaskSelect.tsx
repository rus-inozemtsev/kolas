/**
 * @see https://react.dev/reference/react/useOptimistic
 * @see https://lucide.dev/guide/packages/lucide-react
 */
"use client";

import { ChevronDown } from "lucide-react";
import {
  type ReactNode,
  startTransition,
  useOptimistic,
  useState,
} from "react";
import { updateTask } from "@/lib/actions";

/** Properties of the choice. */
interface TaskSelectProps {
  teamId: string;
  taskId: string;
  field: "status" | "assigneeId";
  label: string;
  value: string;
  /** Values with their names. */
  options: [string, string][];
  /** Icon of the selected value. */
  children: ReactNode;
}

/** Choice of the status or of the assignee of a task that saves itself. */
export function TaskSelect({
  teamId,
  taskId,
  field,
  label,
  value,
  options,
  children,
}: TaskSelectProps) {
  const [selected, setSelected] = useOptimistic(value);
  const [error, setError] = useState<string>();
  const change = (next: string) =>
    startTransition(async () => {
      setSelected(next);
      setError(await updateTask(teamId, taskId, { [field]: next || null }));
    });
  return (
    <span className="flex flex-col gap-1">
      <span className="relative inline-flex h-8 max-w-56 items-center gap-1.5 rounded-full border border-line pl-3 text-[0.8125rem] font-medium hover:border-field has-focus-visible:border-selected-line pointer-coarse:h-touch">
        {children}
        <select
          aria-label={label}
          value={selected}
          onChange={(event) => change(event.target.value)}
          className="h-full min-w-0 cursor-pointer appearance-none truncate rounded-full bg-transparent pr-8 outline-none [&>option]:bg-surface [&>option]:text-foreground"
        >
          {options.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-3 size-3 text-faint"
        />
      </span>
      {error && (
        <span role="alert" className="text-danger">
          {error}
        </span>
      )}
    </span>
  );
}
