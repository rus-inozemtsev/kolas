/** Languages of the website with the paths of their pages. */
export const LOCALES = { be: "/", ru: "/ru", en: "/en" } as const;

/** Language of the website. */
export type Locale = keyof typeof LOCALES;
