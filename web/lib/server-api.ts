/**
 * @see https://nextjs.org/docs/app/api-reference/functions/headers
 */
import { headers } from "next/headers";
import { apiUrl, publicUrl } from "@/lib/env";

/** Headers of the visitor that prove the sign-in. */
const CREDENTIALS = ["cookie", "authorization"];

/** Answer of the API. The error is the code of a rejected request. */
export interface ApiAnswer<T> {
  status: number;
  data: T | null;
  error?: string;
}

/**
 * Sends a request to the Kolas API on behalf of the visitor.
 *
 * - passes the credentials of the visitor on
 * - returns the data, or the code of the error if the API rejected the request
 * - throws an error if the API failed
 */
export async function callApi<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<ApiAnswer<T>> {
  const received = await headers();
  const sent = new Headers({
    "content-type": "application/json",
    origin: publicUrl().origin,
  });
  for (const name of CREDENTIALS) {
    const value = received.get(name);
    if (value) {
      sent.set(name, value);
    }
  }
  const response = await fetch(apiUrl(path), {
    method,
    headers: sent,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  if (response.status >= 500) {
    throw new Error(`Kolas API answered with status ${response.status}`);
  }
  const { status } = response;
  const text = await response.text();
  if (!response.ok) {
    const isJson = response.headers
      .get("content-type")
      ?.includes("application/json");
    return {
      status,
      data: null,
      error: isJson ? JSON.parse(text).error : "internal",
    };
  }
  return { status, data: text ? JSON.parse(text) : null };
}
