/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route
 * @see https://developer.mozilla.org/en-US/docs/Web/API/RequestInit#duplex
 */
import type { NextRequest } from "next/server";
import { apiUrl } from "@/lib/env";

/** Headers that describe one connection or one encoding and are not passed on. */
const SKIPPED_HEADERS = [
  "accept-encoding",
  "connection",
  "content-encoding",
  "expect",
  "host",
  "keep-alive",
  "transfer-encoding",
];

/** Copies the headers that are passed on. */
function copyHeaders(source: Headers): Headers {
  const headers = new Headers(source);
  for (const name of SKIPPED_HEADERS) {
    headers.delete(name);
  }
  headers.set("accept-encoding", "identity");
  return headers;
}

/**
 * Forwards a request to the Kolas API with the same path and query.
 *
 * - streams the body of the request, so that files of any size pass through
 * - streams the answer back with its status and headers
 */
async function forward(request: NextRequest): Promise<Response> {
  const { pathname, search } = request.nextUrl;
  const init: RequestInit & { duplex: "half" } = {
    method: request.method,
    headers: copyHeaders(request.headers),
    body: request.body,
    redirect: "manual",
    cache: "no-store",
    signal: request.signal,
    duplex: "half",
  };
  const response = await fetch(apiUrl(`${pathname}${search}`), init);
  const headers = new Headers(response.headers);
  for (const name of SKIPPED_HEADERS) {
    headers.delete(name);
  }
  return new Response(response.body, { status: response.status, headers });
}

export {
  forward as DELETE,
  forward as GET,
  forward as PATCH,
  forward as POST,
  forward as PUT,
};
