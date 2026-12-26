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

/**
 * Name of the cookie in which the Mac app gives its window an access token.
 * The prefix forbids other sites of the domain to set the cookie.
 */
const TOKEN_COOKIE = env.publicUrl.startsWith("https:")
  ? "__Host-kolas-token"
  : "kolas-token";

/** User who sent a request. The fields after the identifier are known only for a session cookie. */
export interface User {
  id: string;
  name: string | null;
  email: string | null;
  /** Language that the user chose for all products. */
  language: string | null;
  /** Access token that proved the sign-in. */
  token?: string;
}

/** Error of a request whose access token the auth service rejected. */
export class UnauthorizedError extends Error {
  override name = "UnauthorizedError";
}

/** Public keys of the auth service. */
const keys = createRemoteJWKSet(new URL("/api/auth/jwks", env.authApiUrl));

/**
 * Returns the identifier of the user to whom an access token belongs.
 *
 * - verifies the signature, the issuer, the audience and the type of the token
 * - returns null if the token is not valid
 * - throws an error if the keys of the auth service are not available
 */
async function verifyToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, keys, {
      issuer: env.authIssuers,
      audience: env.publicUrl,
      typ: "at+jwt",
      requiredClaims: ["sub", "exp", "azp"],
    });
    return payload.sub ?? null;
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

/** Returns the user to whom an access token belongs, without the data of the account. */
async function findTokenUser(token: string): Promise<User | null> {
  const id = await verifyToken(token);
  return id ? { id, name: null, email: null, language: null, token } : null;
}

/**
 * Returns the user with the name, the email and the language.
 *
 * - returns the user of a session cookie unchanged
 * - requests the data of the user of an access token from the auth API
 * - throws UnauthorizedError if the auth API rejects the token
 * - leaves the data empty if the token does not permit to read it
 */
export async function loadProfile(user: User): Promise<User> {
  if (!user.token) {
    return user;
  }
  const response = await fetch(
    new URL("/api/auth/oauth2/userinfo", env.authApiUrl),
    { headers: { authorization: `Bearer ${user.token}` } },
  );
  if (response.status === 401) {
    throw new UnauthorizedError("Auth API rejected the access token");
  }
  if (response.status >= 500) {
    throw new Error(`Auth API answered with status ${response.status}`);
  }
  const {
    name = null,
    email = null,
    language = null,
  } = response.ok ? ((await response.json()) as Partial<User>) : {};
  return { ...user, name, email, language };
}

/** Returns the access token from the cookies of the window of the Mac app. */
function readTokenCookie(cookie: string): string | undefined {
  return cookie
    .split(/;\s*/)
    .find((item) => item.startsWith(`${TOKEN_COOKIE}=`))
    ?.slice(TOKEN_COOKIE.length + 1);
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
 * - rejects cookies on a changing request from another origin
 * - verifies the access token from the cookie of the Mac app, or the session cookie
 */
export async function findUser(request: Request): Promise<User | null> {
  const [scheme, token] =
    request.headers.get("authorization")?.split(" ") ?? [];
  if (scheme?.toLowerCase() === "bearer" && token) {
    return findTokenUser(token);
  }
  const cookie = request.headers.get("cookie");
  const isTrusted =
    SAFE_METHODS.includes(request.method) ||
    request.headers.get("origin") === env.publicUrl;
  if (!cookie || !isTrusted) {
    return null;
  }
  const appToken = readTokenCookie(cookie);
  return appToken ? findTokenUser(appToken) : verifyCookie(cookie);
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
