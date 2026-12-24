/**
 * @see https://nextjs.org/docs/app/api-reference/functions/cookies
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept-Language
 */
import { cookies, headers } from "next/headers";
import {
  LANGUAGE_COOKIE,
  PREFERENCE_LIFETIME,
  STUDIO_DOMAIN,
  THEME_COOKIE,
} from "@/lib/cookie-names";
import { publicUrl } from "@/lib/env";
import { isTheme, type Theme } from "@/lib/themes";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/lib/locales";

/** Returns the attributes of a cookie with a preference of this product. */
export function preferenceCookie() {
  return {
    path: "/",
    maxAge: PREFERENCE_LIFETIME,
    sameSite: "lax",
    secure: publicUrl().protocol === "https:",
  } as const;
}

/** Returns the attributes of the cookie with the language. On the domain of the studio it is visible to all products. */
export function languageCookie() {
  const isStudio = publicUrl().hostname.endsWith(`.${STUDIO_DOMAIN}`);
  return {
    ...preferenceCookie(),
    ...(isStudio && { domain: `.${STUDIO_DOMAIN}` }),
  };
}

/**
 * Returns the language that the browser knows.
 *
 * - takes the language from the cookie
 * - otherwise takes the first known language of the browser
 * - otherwise takes the default language
 */
export async function savedLocale(): Promise<Locale> {
  const saved = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  if (isLocale(saved)) {
    return saved;
  }
  const accepted = (await headers()).get("accept-language") ?? "";
  return (
    accepted
      .split(",")
      .map((item) => item.trim().slice(0, 2).toLowerCase())
      .find(isLocale) ?? DEFAULT_LOCALE
  );
}

/** Returns the colors that the user chose. */
export async function getTheme(): Promise<Theme> {
  const saved = (await cookies()).get(THEME_COOKIE)?.value;
  return isTheme(saved) ? saved : "system";
}
