/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/path
 */
import { drawRow } from "@/components/Field";
import { SCENE, THREADS } from "@/lib/scene";
import type { Status } from "@/lib/types";

/** First and last columns of the scene for each stage of the ear. */
const RANGES: Record<Status, [number, number]> = {
  todo: [0, 15],
  doing: [15, 35],
  done: [34, 54],
};

/** Size of a cross on the screen, in pixels. */
const CELL = 4;

/** Decorative stage of an ear for an empty column: a sprout, a young ear or a ripe ear. */
export function Stage({ status }: { status: Status }) {
  const [start, end] = RANGES[status];
  const rows = SCENE.map((row) => row.slice(start, end));
  const width = end - start;
  return (
    <svg
      viewBox={`-0.5 -0.5 ${width} ${rows.length}`}
      width={width * CELL}
      height={rows.length * CELL}
      className="max-h-full fill-none app-dark:[&_.stroke-lime-700]:stroke-lime-500 app-dark:[&_.stroke-lime-800]:stroke-lime-600 app-dark:[&_.stroke-red-800]:stroke-red-500 app-dark:[&_.stroke-stone-950]:stroke-neutral-600"
      strokeWidth={0.29}
      strokeLinecap="round"
      aria-hidden
    >
      {Object.entries(THREADS).map(([mark, thread]) => (
        <path
          key={mark}
          className={thread}
          d={rows.map((row, y) => drawRow(row, y, mark)).join("")}
        />
      ))}
    </svg>
  );
}
