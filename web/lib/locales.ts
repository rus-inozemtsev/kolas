/** Languages of the website with the paths of their home pages. */
export const LOCALES = { en: "/", be: "/be", ru: "/ru" } as const;

/** Language of the website. */
export type Locale = keyof typeof LOCALES;

/** Language of the pages without a prefix in the path. */
export const DEFAULT_LOCALE: Locale = "en";

/** Addresses of the website of the studio in each language. */
export const STUDIO_URLS: Record<Locale, string> = {
  en: "https://plotno.by",
  be: "https://plotno.by/be",
  ru: "https://plotno.by/ru",
};

/** Addresses of the documentation in each language. */
export const DOCS_URLS: Record<Locale, string> = {
  en: "https://plotno.by/docs/kolas",
  be: "https://plotno.by/be/docs/kolas",
  ru: "https://plotno.by/ru/docs/kolas",
};

/** Tells whether a value is a language of the website. */
export function isLocale(value: string | null | undefined): value is Locale {
  return Boolean(value && Object.hasOwn(LOCALES, value));
}

/** Returns the addresses of one page in each language. The path starts with a slash. */
export function pagePaths(path: string): Record<Locale, string> {
  return {
    en: path,
    be: `${LOCALES.be}${path}`,
    ru: `${LOCALES.ru}${path}`,
  };
}
