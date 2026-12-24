/** Joins the lines of a text into one. */
export function toLine(text: string): string {
  return text.trim().replace(/\s*\n\s*/g, " ");
}
