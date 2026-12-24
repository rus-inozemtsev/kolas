/**
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-viewport#themecolor
 */
import type { Viewport } from "next";
import type { Theme } from "@/lib/preferences";

/** Colors of the window around the page. They match the background of the working part. */
export const APP_COLORS = { light: "#fff7ed", dark: "#0a0a0a" };

/** Returns the color of the window for the chosen colors. */
export function appColors(theme: Theme): Viewport["themeColor"] {
  return theme === "system"
    ? [
        { media: "(prefers-color-scheme: light)", color: APP_COLORS.light },
        { media: "(prefers-color-scheme: dark)", color: APP_COLORS.dark },
      ]
    : APP_COLORS[theme];
}
