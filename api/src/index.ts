/**
 * @see https://orm.drizzle.team/docs/migrations
 * @see https://elysiajs.com/patterns/deploy.html
 */
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { app } from "./app";
import { db } from "./db/client";
import { env } from "./env";
import { createBucket } from "./storage";

await migrate(db, { migrationsFolder: "drizzle" });

await createBucket();

app.listen(env.port);

console.log(`Kolas API is listening on port ${env.port}`);
