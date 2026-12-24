/**
 * @see https://better-auth.com/docs/authentication/email-password#sign-out
 * @see https://better-auth.com/docs/concepts/users-accounts#update-user
 * @see https://elysiajs.com/essential/handler.html
 */
import { Elysia, t } from "elysia";
import { env } from "../env";
import { userPlugin } from "../user";

/**
 * Sends a change of the account to the auth API.
 *
 * - passes the cookies of the user on
 * - throws an error if the API rejects the change
 * - returns an empty answer with the new cookies
 */
async function forward(
  request: Request,
  path: string,
  body: object,
): Promise<Response> {
  const response = await fetch(new URL(path, env.authApiUrl), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      cookie: request.headers.get("cookie") ?? "",
      origin: env.publicUrl,
    },
    body: JSON.stringify(body),
  });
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
    ({ user: { id, name, email, language } }) => ({
      id,
      name,
      email,
      language,
    }),
    { signedIn: true },
  )
  .patch(
    "/me",
    ({ request, body }) => forward(request, "/api/auth/update-user", body),
    {
      signedIn: true,
      body: t.Object({
        language: t.Union([t.Literal("en"), t.Literal("be"), t.Literal("ru")]),
      }),
    },
  )
  .post(
    "/sign-out",
    ({ request }) => forward(request, "/api/auth/sign-out", {}),
    { signedIn: true },
  );
