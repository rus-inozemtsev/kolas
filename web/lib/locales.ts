/** Languages of the website with the paths of their pages. */
export const LOCALES = { be: "/", ru: "/ru", en: "/en" } as const;

/** Language of the website. */
export type Locale = keyof typeof LOCALES;

/** Addresses of the website of the studio in each language. */
export const STUDIO_URLS: Record<Locale, string> = {
  be: "https://plotno.by",
  ru: "https://plotno.by/ru",
  en: "https://plotno.by/en",
};
