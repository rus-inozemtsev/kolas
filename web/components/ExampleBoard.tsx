/**
 * @see https://tailwindcss.com/docs/styling-with-utility-classes
 */
import { Avatar } from "@/components/Avatar";
import { StatusIcon } from "@/components/StatusIcon";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { STATUSES } from "@/lib/types";

/** Properties of the example. */
interface ExampleBoardProps {
  locale: Locale;
  /** Styles of a column. */
  columnClassName: string;
}

/** Decorative columns of a board with example tasks. */
export function ExampleBoard({ locale, columnClassName }: ExampleBoardProps) {
  const { app: texts } = messages[locale];
  return STATUSES.map((status, column) => (
    <div
      key={status}
      className={`flex flex-1 flex-col gap-2 rounded-panel bg-background p-2.5 ${columnClassName}`}
    >
      <div className="flex items-center gap-2 px-1 py-1 font-semibold">
        <StatusIcon status={status} />
        {texts[status]}
      </div>
      {texts.exampleTasks[column].map((title, row) => (
        <div
          key={title}
          className="rounded-control border border-line/70 bg-surface p-3 shadow-xs"
        >
          <p className={status === "done" ? "text-muted" : ""}>{title}</p>
          <div className="mt-3 flex items-center justify-between text-xs text-muted">
            {3 * row + column + 1}
            <Avatar
              isMe={(row + column) % 2 === 0}
              name={texts.exampleMembers[(row + column) % 2]}
            />
          </div>
        </div>
      ))}
    </div>
  ));
}
