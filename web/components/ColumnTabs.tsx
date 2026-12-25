/**
 * @see https://tailwindcss.com/docs/hover-focus-and-other-states#styling-based-on-descendants
 */
import { useApp } from "@/components/AppContext";
import { StatusIcon } from "@/components/StatusIcon";
import type { Column } from "@/lib/board";

/** Properties of the tabs. */
interface ColumnTabsProps {
  columns: Column[];
}

/** Tabs that choose the visible column on a narrow screen. */
export function ColumnTabs({ columns }: ColumnTabsProps) {
  const { texts } = useApp();
  return (
    <div
      role="radiogroup"
      aria-label={texts.status}
      className="flex shrink-0 gap-1 px-4 py-3 wide:hidden"
    >
      {columns.map(({ status, total }) => (
        <label
          key={status}
          className="flex h-touch min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 rounded-control border border-line text-sm font-medium text-muted has-checked:bg-selected has-checked:text-foreground has-focus-visible:ring-3 has-focus-visible:ring-foreground/30"
        >
          <input
            type="radio"
            name="column"
            id={`tab-${status}`}
            defaultChecked={status === "todo"}
            className="sr-only"
          />
          <StatusIcon status={status} />
          <span className="truncate">{texts[status]}</span>
          <span className="font-normal text-faint tabular-nums">{total}</span>
        </label>
      ))}
    </div>
  );
}
