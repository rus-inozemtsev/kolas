/** Colors that the user can choose. The first ones follow the system. */
export const THEMES = ["system", "light", "dark"] as const;

/** Colors of the working part. */
export type Theme = (typeof THEMES)[number];

/** Tells whether a value is a choice of colors. */
export function isTheme(value: unknown): value is Theme {
  return THEMES.some((theme) => theme === value);
}
