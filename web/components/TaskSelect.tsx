/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

/** Properties of the choice. */
interface TaskSelectProps {
  label: string;
  value: string;
  /** Values with their names. */
  options: [string, string][];
  onChange: (value: string) => void;
  /** Icon of the selected value. */
  children: ReactNode;
}

/** Choice of the status or of the assignee of a task. */
export function TaskSelect({
  label,
  value,
  options,
  onChange,
  children,
}: TaskSelectProps) {
  return (
    <span className="relative inline-flex h-8 max-w-56 items-center gap-1.5 rounded-full border border-line pl-3 text-sm font-medium hover:border-field has-focus-visible:ring-3 has-focus-visible:ring-foreground/30 pointer-coarse:h-touch">
      {children}
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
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
  );
}
