/**
 * @see https://elysiajs.com/essential/plugin.html
 * @see https://elysiajs.com/patterns/error-handling.html
 */
import { sql } from "drizzle-orm";
import { Elysia } from "elysia";
import { db } from "./db/client";
import { accountRoutes } from "./routes/account";
import { fileRoutes } from "./routes/files";
import { inviteRoutes } from "./routes/invites";
import { syncRoutes } from "./routes/sync";
import { taskRoutes } from "./routes/tasks";
import { teamRoutes } from "./routes/teams";
import { MAX_FILE_SIZE } from "./storage";
import { UnauthorizedError } from "./user";

/** HTTP application of the service. */
export const app = new Elysia({ serve: { maxRequestBodySize: MAX_FILE_SIZE } })
  .onError(({ code, error, status }) => {
    if (code === "VALIDATION" || code === "PARSE") {
      return status(422, { error: "invalid_request" });
    }
    if (code === "NOT_FOUND") {
      return status(404, { error: "not_found" });
    }
    if (error instanceof UnauthorizedError) {
      return status(401, { error: "unauthorized" });
    }
    console.error(error);
    return status(500, { error: "internal" });
  })
  .get("/health", async () => {
    await db.execute(sql`select 1`);
    return { status: "ok" };
  })
  .group("/api", (api) =>
    api
      .use(accountRoutes)
      .use(teamRoutes)
      .use(inviteRoutes)
      .use(taskRoutes)
      .use(fileRoutes)
      .use(syncRoutes),
  );
