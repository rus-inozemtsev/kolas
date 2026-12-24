/**
 * @see https://elysiajs.com/patterns/macro.html
 * @see https://github.com/panva/jose/blob/main/docs/jwks/remote/functions/createRemoteJWKSet.md
 * @see https://better-auth.com/docs/plugins/oauth-provider/resource-server
 */
import { Elysia } from "elysia";
import { createRemoteJWKSet, errors, jwtVerify } from "jose";
import { env } from "./env";

/** Methods that do not change data. */
const SAFE_METHODS = ["GET", "HEAD"];

/** User who sent a request. The fields after the identifier are known only for a session cookie. */
export interface User {
  id: string;
  name: string | null;
  email: string | null;
  /** Language that the user chose for all products. */
  language: string | null;
}

/** Public keys of the auth service. */
const keys = createRemoteJWKSet(new URL("/api/auth/jwks", env.authApiUrl));

/**
 * Returns the user to whom an access token belongs.
 *
 * - verifies the signature, the issuer, the audience and the type of the token
 * - returns null if the token is not valid
 * - throws an error if the keys of the auth service are not available
 */
async function verifyToken(token: string): Promise<User | null> {
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: env.authIssuer,
      audience: env.publicUrl,
      typ: "at+jwt",
      requiredClaims: ["sub", "exp", "azp"],
    });
    return payload.sub
      ? { id: payload.sub, name: null, email: null, language: null }
      : null;
  } catch (error) {
    const isRejected =
      error instanceof errors.JWTClaimValidationFailed ||
      error instanceof errors.JWTExpired ||
      error instanceof errors.JWTInvalid ||
      error instanceof errors.JWSInvalid ||
      error instanceof errors.JWSSignatureVerificationFailed ||
      error instanceof errors.JOSEAlgNotAllowed ||
      error instanceof errors.JOSENotSupported ||
      error instanceof errors.JWKSNoMatchingKey;
    if (isRejected) {
      return null;
    }
    throw error;
  }
}

/**
 * Returns the user to whom a session cookie belongs.
 *
 * - sends the cookies to the auth API
 * - throws an error if the API answers with an error
 * - returns the user, or null if there is no valid session
 */
async function verifyCookie(cookie: string): Promise<User | null> {
  const response = await fetch(
    new URL("/api/auth/get-session?disableRefresh=true", env.authApiUrl),
    { headers: { cookie } },
  );
  if (!response.ok) {
    throw new Error(`Auth API answered with status ${response.status}`);
  }
  const session = (await response.json()) as { user: User } | null;
  if (!session) {
    return null;
  }
  const { id, name, email, language = null } = session.user;
  return { id, name, email, language };
}

/**
 * Finds the user who sent a request.
 *
 * - verifies the access token if the request has one
 * - otherwise verifies the session cookie
 * - rejects a cookie on a changing request from another origin
 */
export async function findUser(request: Request): Promise<User | null> {
  const [scheme, token] =
    request.headers.get("authorization")?.split(" ") ?? [];
  if (scheme?.toLowerCase() === "bearer" && token) {
    return verifyToken(token);
  }
  const cookie = request.headers.get("cookie");
  const isTrusted =
    SAFE_METHODS.includes(request.method) ||
    request.headers.get("origin") === env.publicUrl;
  return cookie && isTrusted ? verifyCookie(cookie) : null;
}

/** Plugin that gives routes the user and rejects requests without one. */
export const userPlugin = new Elysia({ name: "user" }).macro({
  signedIn: {
    async resolve({ request, status }) {
      const user = await findUser(request);
      if (!user) {
        return status(401, { error: "unauthorized" });
      }
      return { user, userId: user.id };
    },
  },
});
