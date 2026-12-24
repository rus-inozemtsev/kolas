/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/path
 */
import type { Status } from "@/lib/types";

/** Color of the icon of each status. */
const COLORS: Record<Status, string> = {
  todo: "text-faint",
  doing: "text-amber-400",
  done: "text-lime-600",
};

/** Icon of a status of a task: an empty circle, a half of a circle or a check mark. */
export function StatusIcon({ status }: { status: Status }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`size-3.5 shrink-0 fill-none stroke-current ${COLORS[status]}`}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx={8} cy={8} r={6.4} />
      {status === "doing" && (
        <path
          d="M8 4.4a3.6 3.6 0 0 1 0 7.2z"
          className="fill-current stroke-none"
        />
      )}
      {status === "done" && <path d="M5.2 8.2l2 2 3.7-4" />}
    </svg>
  );
}
