/**
 * @see https://better-auth.com/docs/authentication/email-password#sign-out
 * @see https://better-auth.com/docs/concepts/users-accounts#update-user
 * @see https://github.com/rus-inozemtsev/plotno-auth#readme
 * @see https://elysiajs.com/essential/handler.html
 */
import { Elysia, t } from "elysia";
import { env } from "../env";
import { loadProfile, UnauthorizedError, userPlugin } from "../user";

/**
 * Sends a change of the account to the auth API.
 *
 * - passes the cookies or the access token of the user on
 * - throws UnauthorizedError if the API rejects the access token
 * - throws an error if the API rejects the change
 * - returns an empty answer with the new cookies
 */
async function forward(
  request: Request,
  token: string | undefined,
  path: string,
  body: object,
): Promise<Response> {
  const response = await fetch(new URL(path, env.authApiUrl), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: env.publicUrl,
      ...(token
        ? { authorization: `Bearer ${token}` }
        : { cookie: request.headers.get("cookie") ?? "" }),
    },
    body: JSON.stringify(body),
  });
  if (token && response.status === 401) {
    throw new UnauthorizedError("Auth API rejected the access token");
  }
  if (!response.ok) {
    throw new Error(`Auth API answered with status ${response.status}`);
  }
  const headers = new Headers();
  for (const cookie of response.headers.getSetCookie()) {
    headers.append("set-cookie", cookie);
  }
  return new Response(null, { status: 204, headers });
}

/** Routes of the signed-in user. */
export const accountRoutes = new Elysia()
  .use(userPlugin)
  .get(
    "/me",
    async ({ user }) => {
      const { id, name, email, language } = await loadProfile(user);
      return { id, name, email, language };
    },
    { signedIn: true },
  )
  .patch(
    "/me",
    ({ user, request, body }) =>
      forward(
        request,
        user.token,
        user.token ? "/api/auth/oauth2/language" : "/api/auth/update-user",
        body,
      ),
    {
      signedIn: true,
      body: t.Object({
        language: t.Union([t.Literal("en"), t.Literal("be"), t.Literal("ru")]),
      }),
    },
  )
  .post(
    "/sign-out",
    ({ user, request, status }) =>
      user.token
        ? status(204, undefined)
        : forward(request, undefined, "/api/auth/sign-out", {}),
    { signedIn: true },
  );
