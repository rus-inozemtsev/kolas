/**
 * @see https://better-auth.com/docs/authentication/email-password#sign-out
 * @see https://elysiajs.com/essential/handler.html
 */
import { Elysia } from "elysia";
import { env } from "../env";
import { userPlugin } from "../user";

/** Routes of the signed-in user. */
export const accountRoutes = new Elysia()
  .use(userPlugin)
  .get("/me", ({ user: { id, name, email } }) => ({ id, name, email }), {
    signedIn: true,
  })
  .post(
    "/sign-out",
    async ({ request }) => {
      const response = await fetch(
        new URL("/api/auth/sign-out", env.authApiUrl),
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            cookie: request.headers.get("cookie") ?? "",
            origin: env.publicUrl,
          },
          body: "{}",
        },
      );
      if (!response.ok) {
        throw new Error(`Auth API answered with status ${response.status}`);
      }
      const headers = new Headers();
      for (const cookie of response.headers.getSetCookie()) {
        headers.append("set-cookie", cookie);
      }
      return new Response(null, { status: 204, headers });
    },
    { signedIn: true },
  );
