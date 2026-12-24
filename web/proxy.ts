/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/proxy
 * @see https://nextjs.org/docs/app/api-reference/functions/next-response
 */
import { LANGUAGE_COOKIE, TEAM_COOKIE } from "@/lib/cookie-names";
import { type NextRequest, NextResponse } from "next/server";
import { publicUrl } from "@/lib/env";
import { isLocale } from "@/lib/locales";
import { APP_PATH, boardPath, invitePath } from "@/lib/paths";
import { languageCookie, preferenceCookie } from "@/lib/preferences";

/** Address of a board with the identifier of its team. */
const TEAM_PATTERN = new RegExp(`^${APP_PATH}/([0-9a-f-]{36})(?:/|$)`);

/** Name of the parameter with the language of the page that led to the working part. */
const LANGUAGE_PARAM = "lang";

/** Returns the address in the working part for an old link to a team or an invitation. */
function newAddress(params: URLSearchParams): string {
  const invite = params.get("invite");
  return invite
    ? invitePath(invite)
    : boardPath(encodeURIComponent(params.get("team") ?? ""), {
        task: params.get("task") ?? undefined,
      });
}

/**
 * Prepares requests to the working part.
 *
 * - redirects old links from the home pages
 * - keeps the language of the previous page if the user has not chosen one, and removes it from the address
 * - remembers the open team
 */
export function proxy(request: NextRequest): NextResponse {
  const { pathname, searchParams } = request.nextUrl;
  const isApp = pathname === APP_PATH || pathname.startsWith(`${APP_PATH}/`);
  const language = isApp ? searchParams.get(LANGUAGE_PARAM) : pathname.slice(1);

  let target = isApp ? null : newAddress(searchParams);
  if (isApp && searchParams.has(LANGUAGE_PARAM)) {
    const params = new URLSearchParams(searchParams);
    params.delete(LANGUAGE_PARAM);
    target = params.size > 0 ? `${pathname}?${params}` : pathname;
  }

  const response = target
    ? NextResponse.redirect(new URL(target, publicUrl()))
    : NextResponse.next();
  if (isLocale(language) && !request.cookies.has(LANGUAGE_COOKIE)) {
    response.cookies.set(LANGUAGE_COOKIE, language, languageCookie());
  }
  const teamId = TEAM_PATTERN.exec(pathname)?.[1];
  if (teamId && request.cookies.get(TEAM_COOKIE)?.value !== teamId) {
    response.cookies.set(TEAM_COOKIE, teamId, preferenceCookie());
  }
  return response;
}

export const config = {
  matcher: [
    "/app/:path*",
    { source: "/", has: [{ type: "query", key: "team" }] },
    { source: "/", has: [{ type: "query", key: "invite" }] },
    { source: "/(be|ru)", has: [{ type: "query", key: "team" }] },
    { source: "/(be|ru)", has: [{ type: "query", key: "invite" }] },
  ],
};
