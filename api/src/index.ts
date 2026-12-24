/**
 * @see https://orm.drizzle.team/docs/migrations
 * @see https://elysiajs.com/patterns/deploy.html
 */
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { app } from "./app";
import { db } from "./db/client";
import { env } from "./env";
import { forgetChanges } from "./routes/sync";
import { createBucket } from "./storage";

/** Interval between the cleanups of the repeated changes, in milliseconds. */
const CLEANUP_INTERVAL = 24 * 60 * 60 * 1000;

await migrate(db, { migrationsFolder: "drizzle" });

await createBucket();

/** Runs the cleanup and writes its error to the log. */
const clean = () =>
  forgetChanges().catch((error) => console.error("Cleanup failed:", error));

void clean();
setInterval(clean, CLEANUP_INTERVAL);

app.listen(env.port);

console.log(`Kolas API is listening on port ${env.port}`);
