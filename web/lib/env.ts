/**
 * @see https://nextjs.org/docs/app/guides/environment-variables
 */
import { LOCALES, pagePaths, type Locale } from "@/lib/locales";

/**
 * Reads an address from the environment.
 *
 * - looks up the variable on every call
 * - throws an error if the variable is not set
 * - returns the parsed address
 */
function readUrl(name: string): URL {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not set`);
  }
  return new URL(value);
}

/** Builds the address of a Kolas API endpoint. */
export function apiUrl(path: string): URL {
  return new URL(path, readUrl("KOLAS_API_URL"));
}

/** Returns the public address of the website. */
export function publicUrl(): URL {
  return readUrl("PUBLIC_URL");
}

/** Returns the public address of the account page in one language. */
export function accountUrl(locale: Locale): string {
  return new URL(LOCALES[locale], readUrl("AUTH_URL")).href;
}

/**
 * Builds the address of a page of the auth service.
 *
 * - takes the path of the page in the given language
 * - adds the page of the website to open after sign-in
 */
export function authPageUrl(
  locale: Locale,
  path: string,
  returnPath: string,
): string {
  const url = new URL(pagePaths(path)[locale], readUrl("AUTH_URL"));
  url.searchParams.set("redirect", new URL(returnPath, publicUrl()).href);
  return url.href;
}
