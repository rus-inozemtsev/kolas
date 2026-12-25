/**
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat
 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat
 */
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

/** Belarusian names of today and yesterday. */
const RECENT_DAYS = ["сёння", "учора"];

/** Duration of a day, in milliseconds. */
const DAY = 86_400_000;

/** Returns the number of days between a date and today. */
function countDays(date: Date): number {
  const [from, to] = [date, new Date()].map((day) =>
    Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()),
  );
  return Math.round((to - from) / DAY);
}

/**
 * Formats a moment with its time in the given language.
 *
 * - names today and yesterday by words
 * - writes other days as dates
 */
export function formatMoment(moment: number, locale: Locale): string {
  const date = new Date(moment);
  const days = countDays(date);
  const time = new Intl.DateTimeFormat(NUMBER_LOCALES[locale], {
    timeStyle: "short",
  }).format(date);
  if (days < 0 || days >= RECENT_DAYS.length) {
    return `${formatDate(date.toISOString(), locale)}, ${time}`;
  }
  const day =
    locale === "be"
      ? RECENT_DAYS[days]
      : new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(
          -days,
          "day",
        );
  return `${day}, ${time}`;
}
