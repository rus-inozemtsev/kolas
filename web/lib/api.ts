/**
 * @see https://swr.vercel.app/docs/error-handling
 */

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
 * - reloads the page if the session has ended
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
  if (response.status === 401) {
    window.location.reload();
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
 * - sends the contents as the body and the name in the query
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
    body: file,
  });
}

/** Loads data for SWR. */
export async function load<T>(path: string): Promise<T> {
  return (await send<T>("GET", path)).data;
}
