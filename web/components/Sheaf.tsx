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

/** Delay between the appearance of adjacent crosses, in milliseconds. */
const STITCH_DELAY = 25;

/** Properties of the ornament. */
interface SheafProps {
  className: string;
  /** Description for screen readers. Without it the ornament is decorative. */
  label?: string;
  isAnimated?: boolean;
}

/** Ornament "Kolas": a sheaf of cross-stitches. */
export function Sheaf({ className, label, isAnimated }: SheafProps) {
  return (
    <svg
      viewBox={`-0.7 -0.7 ${ROWS.length + 0.4} ${ROWS.length + 0.4}`}
      className={`fill-none stroke-red-700 ${className}`}
      strokeWidth={0.29}
      strokeLinecap="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {CROSSES.map(({ x, y }, index) => (
        <path
          key={`${x} ${y}`}
          d={`M${x - 0.32} ${y - 0.32}l.64 .64m0-.64l-.64 .64`}
          className={
            isAnimated
              ? "animate-stitch [transform-box:fill-box] origin-center"
              : ""
          }
          style={
            isAnimated
              ? { animationDelay: `${index * STITCH_DELAY}ms` }
              : undefined
          }
        />
      ))}
    </svg>
  );
}
