CREATE TYPE "public"."record_kind" AS ENUM('team', 'member', 'task', 'file');--> statement-breakpoint
CREATE TABLE "applied_changes" (
	"id" uuid PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deletions" (
	"team_id" uuid NOT NULL,
	"kind" "record_kind" NOT NULL,
	"record_id" text NOT NULL,
	"revision" integer NOT NULL,
	CONSTRAINT "deletions_team_id_kind_record_id_pk" PRIMARY KEY("team_id","kind","record_id")
);
--> statement-breakpoint
ALTER TABLE "files" ADD COLUMN "revision" integer;--> statement-breakpoint
ALTER TABLE "members" ADD COLUMN "revision" integer;--> statement-breakpoint
ALTER TABLE "tasks" ADD COLUMN "revision" integer;--> statement-breakpoint
ALTER TABLE "teams" ADD COLUMN "revision" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "teams" ADD COLUMN "last_revision" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
CREATE TEMP TABLE "numbered" ON COMMIT DROP AS
	SELECT "kind", "team_id", "id",
		1 + row_number() OVER (PARTITION BY "team_id" ORDER BY "created_at", "kind", "id") AS "revision"
	FROM (
		SELECT 'member' AS "kind", "team_id", "user_id" AS "id", "created_at" FROM "members"
		UNION ALL
		SELECT 'task', "team_id", "id"::text, "created_at" FROM "tasks"
		UNION ALL
		SELECT 'file', "team_id", "id"::text, "created_at" FROM "files"
	) AS "copied";--> statement-breakpoint
UPDATE "members" SET "revision" = "numbered"."revision" FROM "numbered" WHERE "numbered"."kind" = 'member' AND "numbered"."team_id" = "members"."team_id" AND "numbered"."id" = "members"."user_id";--> statement-breakpoint
UPDATE "tasks" SET "revision" = "numbered"."revision" FROM "numbered" WHERE "numbered"."kind" = 'task' AND "numbered"."id" = "tasks"."id"::text;--> statement-breakpoint
UPDATE "files" SET "revision" = "numbered"."revision" FROM "numbered" WHERE "numbered"."kind" = 'file' AND "numbered"."id" = "files"."id"::text;--> statement-breakpoint
UPDATE "teams" SET "last_revision" = "last"."revision" FROM (SELECT "team_id", max("revision") AS "revision" FROM "numbered" GROUP BY "team_id") AS "last" WHERE "last"."team_id" = "teams"."id";--> statement-breakpoint
ALTER TABLE "members" ALTER COLUMN "revision" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "tasks" ALTER COLUMN "revision" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "files" ALTER COLUMN "revision" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "deletions" ADD CONSTRAINT "deletions_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "applied_changes_created_at_idx" ON "applied_changes" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "deletions_team_id_revision_idx" ON "deletions" USING btree ("team_id","revision");--> statement-breakpoint
CREATE INDEX "files_team_id_revision_idx" ON "files" USING btree ("team_id","revision");--> statement-breakpoint
CREATE INDEX "members_team_id_revision_idx" ON "members" USING btree ("team_id","revision");--> statement-breakpoint
CREATE INDEX "tasks_team_id_revision_idx" ON "tasks" USING btree ("team_id","revision");