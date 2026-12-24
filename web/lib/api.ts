/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/fetch
 */

/** Statuses of a proxy that cannot reach the service. */
const UNAVAILABLE = [502, 503, 504];

/** Error answer of the API. */
export class ApiError extends Error {
  /** Code of the error. */
  readonly code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

/**
 * Sends a request and decodes the answer.
 *
 * - throws an error with its own code if there is no connection
 * - throws the same error if the service cannot be reached
 * - throws an error with the code from the answer
 * - returns the status and the decoded answer
 */
async function request<T>(
  path: string,
  init: RequestInit,
): Promise<{ status: number; data: T }> {
  let response: Response;
  try {
    response = await fetch(path, init);
  } catch {
    throw new ApiError("offline");
  }
  if (UNAVAILABLE.includes(response.status)) {
    throw new ApiError("offline");
  }
  const text = await response.text();
  if (!response.ok) {
    const isJson = response.headers
      .get("content-type")
      ?.includes("application/json");
    throw new ApiError((isJson && JSON.parse(text).error) || "internal");
  }
  return {
    status: response.status,
    data: (text ? JSON.parse(text) : null) as T,
  };
}

/**
 * Sends a request to the API on the origin of the page.
 *
 * - encodes the body as JSON
 * - returns the status and the decoded answer
 */
export async function send<T>(
  method: string,
  path: string,
  body?: unknown,
  init?: RequestInit,
): Promise<{ status: number; data: T }> {
  return request(path, {
    ...init,
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

/** Largest size of a file that the API accepts, in bytes. */
const MAX_FILE_SIZE = 50 * 1024 * 1024;

/**
 * Uploads a file to a task.
 *
 * - throws an error if the file is larger than the limit
 * - sends the contents as bytes, which the scheme of the Mac app can also receive, and the name in the query
 */
export async function upload(
  teamId: string,
  taskId: string,
  file: File,
): Promise<void> {
  if (file.size > MAX_FILE_SIZE) {
    throw new ApiError("file_too_large");
  }
  const query = new URLSearchParams({ name: file.name });
  await request(`/api/teams/${teamId}/tasks/${taskId}/files?${query}`, {
    method: "POST",
    headers: { "content-type": file.type || "application/octet-stream" },
    body: await file.arrayBuffer(),
  });
}

/** Loads data for SWR. */
export async function load<T>(path: string): Promise<T> {
  return (await send<T>("GET", path)).data;
}
