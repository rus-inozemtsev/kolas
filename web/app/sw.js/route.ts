/**
 * @see https://nextjs.org/docs/app/api-reference/file-conventions/route#caching
 * @see https://nodejs.org/api/fs.html#fspromisesreadfilepath-options
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const dynamic = "force-static";

/**
 * Builds the service worker of the release.
 *
 * - reads the common source during the build
 * - writes a new identifier of the release into it
 */
export async function GET(): Promise<Response> {
  const source = await readFile(join(process.cwd(), "pwa/sw.js"), "utf8");
  return new Response(source.replace("__VERSION__", crypto.randomUUID()), {
    headers: { "content-type": "text/javascript; charset=utf-8" },
  });
}
