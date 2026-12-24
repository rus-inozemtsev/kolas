import type { Locale } from "@/lib/locales";

/** Joins the lines of a text into one. */
export function toLine(text: string): string {
  return text.trim().replace(/\s*\n\s*/g, " ");
}

/** Language of the numbers. Browsers have no data for Belarusian, whose numbers look like the Russian ones. */
const NUMBER_LOCALES: Record<Locale, string> = { en: "en", be: "ru", ru: "ru" };

/** Units of the file size, each a thousand times larger than the previous one. */
const UNITS: Record<Locale, string[]> = {
  en: ["B", "KB", "MB"],
  be: ["Б", "КБ", "МБ"],
  ru: ["Б", "КБ", "МБ"],
};

/** Formats the size of a file in the given language. */
export function formatSize(size: number, locale: Locale): string {
  const units = UNITS[locale];
  const power = Math.min(
    Math.floor(Math.log10(Math.max(size, 1)) / 3),
    units.length - 1,
  );
  const number = new Intl.NumberFormat(NUMBER_LOCALES[locale], {
    maximumFractionDigits: 1,
  }).format(size / 1000 ** power);
  return `${number}\u00a0${units[power]}`;
}

/** Belarusian names of the months in a date. */
const MONTHS = [
  "студзеня",
  "лютага",
  "сакавіка",
  "красавіка",
  "мая",
  "чэрвеня",
  "ліпеня",
  "жніўня",
  "верасня",
  "кастрычніка",
  "лістапада",
  "снежня",
];

/** Formats a date in the given language. Browsers have no Belarusian names of the months. */
export function formatDate(value: string, locale: Locale): string {
  const date = new Date(value);
  return locale === "be"
    ? `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()} г.`
    : new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(date);
}
