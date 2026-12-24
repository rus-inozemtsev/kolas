/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/path
 */

/** Rows of the mark: "X" is a cross, "." is an empty cell. */
const ROWS = [
  "X.X.X.X.X",
  ".X.X.X.X.",
  "..X.X.X..",
  "...XXX...",
  "..XXXXX..",
  "...XXX...",
  "..X.X.X..",
  ".X..X..X.",
  "X...X...X",
];

/** Positions of the crosses. */
const CROSSES = ROWS.flatMap((row, y) =>
  [...row].flatMap((cell, x) => (cell === "X" ? [{ x, y }] : [])),
);

/** Decorative ornament "Kolas": a sheaf of cross-stitches. */
export function Sheaf({ className }: { className: string }) {
  return (
    <svg
      viewBox={`-0.7 -0.7 ${ROWS.length + 0.4} ${ROWS.length + 0.4}`}
      className={`fill-none stroke-current ${className}`}
      strokeWidth={0.29}
      strokeLinecap="round"
      aria-hidden
    >
      {CROSSES.map(({ x, y }) => (
        <path
          key={`${x} ${y}`}
          d={`M${x - 0.32} ${y - 0.32}l.64 .64m0-.64l-.64 .64`}
        />
      ))}
    </svg>
  );
}
