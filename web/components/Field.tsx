/**
 * @see https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/path
 */
import { SCENE, THREADS } from "@/lib/scene";

/** Half of the size of a cross, in cells of the pattern. */
const ARM = 0.32;

/** Delay between the appearance of adjacent rows, in milliseconds. */
const ROW_DELAY = 25;

/** Number of crosses of the ground to the right of the pattern. */
const GROUND_LENGTH = 200;

/** Returns the path of the crosses that a letter marks in a row. */
function drawRow(row: string, y: number, mark: string): string {
  return [...row]
    .map((cell, x) =>
      cell === mark
        ? `M${(x - ARM).toFixed(2)} ${(y - ARM).toFixed(2)}l.64 .64m0-.64l-.64 .64`
        : "",
    )
    .join("");
}

/** Properties of the picture. */
interface FieldProps {
  className: string;
  /** Description for screen readers. */
  label: string;
}

/**
 * Picture of three stages of an ear made of cross-stitches.
 *
 * - draws a path for each row and thread
 * - continues the ground to the right, beyond the box of the picture
 * - shows the rows one by one, from the ground to the top
 */
export function Field({ className, label }: FieldProps) {
  return (
    <svg
      viewBox={`-0.5 -0.5 ${SCENE[0].length} ${SCENE.length}`}
      className={`overflow-visible fill-none ${className}`}
      strokeWidth={0.29}
      strokeLinecap="round"
      role="img"
      aria-label={label}
    >
      {SCENE.map((row, y) => (
        <g
          key={y}
          className="animate-grow"
          style={{ animationDelay: `${(SCENE.length - 1 - y) * ROW_DELAY}ms` }}
        >
          {Object.entries(THREADS)
            .filter(([mark]) => row.includes(mark))
            .map(([mark, thread]) => (
              <path
                key={mark}
                d={drawRow(
                  y === SCENE.length - 1
                    ? row + mark.repeat(GROUND_LENGTH)
                    : row,
                  y,
                  mark,
                )}
                className={thread}
              />
            ))}
        </g>
      ))}
    </svg>
  );
}
