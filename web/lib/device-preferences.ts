/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Document/cookie
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
 */
import { send } from "@/lib/api";
import {
  LANGUAGE_COOKIE,
  PREFERENCE_LIFETIME,
  STUDIO_DOMAIN,
  TEAM_COOKIE,
  THEME_COOKIE,
} from "@/lib/cookie-names";
import type { Locale } from "@/lib/locales";
import { DESKTOP_PATHS, LANGUAGE_PARAM } from "@/lib/paths";
import { isDesktop } from "@/lib/platform";
import { saveOfflineLanguage } from "@/lib/service-worker";
import { isTheme, type Theme } from "@/lib/themes";

/**
 * Saves a preference on the device.
 *
 * - writes it to the storage of the page, which also works in the Mac app
 * - writes it to a cookie for the server, with the domain if it is set
 */
function savePreference(name: string, value: string, domain?: string): void {
  localStorage.setItem(name, value);
  document.cookie = [
    `${name}=${value}`,
    "path=/",
    `max-age=${PREFERENCE_LIFETIME}`,
    "samesite=lax",
    window.location.protocol === "https:" ? "secure" : "",
    domain ? `domain=${domain}` : "",
  ]
    .filter(Boolean)
    .join("; ");
}

/** Returns the colors of the document. */
export function readTheme(): Theme {
  const { colors } = document.documentElement.dataset;
  return isTheme(colors) ? colors : "system";
}

/** Shows the chosen colors and saves them. */
export function chooseTheme(theme: Theme): void {
  document.documentElement.dataset.colors = theme;
  savePreference(THEME_COOKIE, theme);
}

/** Saves the last open team. */
export function rememberTeam(teamId: string): void {
  savePreference(TEAM_COOKIE, teamId);
}

/** Returns the last open team, or null on the server. */
export function lastTeam(): string | null {
  return typeof localStorage === "undefined"
    ? null
    : localStorage.getItem(TEAM_COOKIE);
}

/** Removes the preferences that belong to the user. */
export function forgetTeam(): void {
  localStorage.removeItem(TEAM_COOKIE);
}

/**
 * Changes the language of the working part.
 *
 * - saves the language in the account, then on the device
 * - opens the page again in the new language
 */
export async function chooseLanguage(language: Locale): Promise<void> {
  await send("PATCH", "/api/me", { language });
  if (isDesktop()) {
    window.location.assign(
      `${DESKTOP_PATHS.language}?${LANGUAGE_PARAM}=${language}`,
    );
    return;
  }
  const isStudio = window.location.hostname.endsWith(`.${STUDIO_DOMAIN}`);
  savePreference(
    LANGUAGE_COOKIE,
    language,
    isStudio ? `.${STUDIO_DOMAIN}` : undefined,
  );
  if ("caches" in window) {
    await saveOfflineLanguage(language).catch(() => {});
  }
  window.location.reload();
}
