/** Joins the lines of a text into one. */
export function toLine(text: string): string {
  return text.trim().replace(/\s*\n\s*/g, " ");
}

/** Units of the file size, each a thousand times larger than the previous one. */
const UNITS = ["byte", "kilobyte", "megabyte"] as const;

/** Formats the size of a file in the given language. */
export function formatSize(size: number, locale: string): string {
  const power = Math.min(
    Math.floor(Math.log10(Math.max(size, 1)) / 3),
    UNITS.length - 1,
  );
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: UNITS[power],
    maximumFractionDigits: 1,
  }).format(size / 1000 ** power);
}
