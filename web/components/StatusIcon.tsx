/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { Circle, CircleCheck, CircleDot } from "lucide-react";
import type { Status } from "@/lib/types";

/** Icon of each status. */
const ICONS = { todo: Circle, doing: CircleDot, done: CircleCheck };

/** Color of the icon of each status. */
const COLORS: Record<Status, string> = {
  todo: "text-neutral-500",
  doing: "text-red-700",
  done: "text-emerald-700",
};

/** Mark of a status of a task. */
export function StatusIcon({ status }: { status: Status }) {
  const Icon = ICONS[status];
  return (
    <Icon
      aria-hidden
      className={`size-4 shrink-0 ${COLORS[status]}`}
      strokeWidth={2.25}
    />
  );
}
