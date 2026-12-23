/**
 * @see https://orm.drizzle.team/docs/sql-schema-declaration
 * @see https://orm.drizzle.team/docs/indexes-constraints
 */
import {
  bigint,
  foreignKey,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

/** Roles of the members of a team. */
export const memberRole = pgEnum("member_role", ["owner", "member"]);

/** Statuses of a task in the order of work. */
export const taskStatus = pgEnum("task_status", ["todo", "doing", "done"]);

const createdAt = timestamp("created_at", { withTimezone: true })
  .notNull()
  .defaultNow();

/** Teams. Each team numbers its tasks on its own. */
export const teams = pgTable("teams", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  lastTaskNumber: integer("last_task_number").notNull().default(0),
  createdAt,
});

/** Membership of users in teams with the name and the email for the other members. */
export const members = pgTable(
  "members",
  {
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    role: memberRole("role").notNull(),
    name: text("name"),
    email: text("email"),
    createdAt,
  },
  (table) => [
    primaryKey({ columns: [table.teamId, table.userId] }),
    index("members_user_id_idx").on(table.userId),
  ],
);

/** Invitation links. A team has at most one, and only the hash of its token is stored. */
export const invites = pgTable("invites", {
  teamId: uuid("team_id")
    .primaryKey()
    .references(() => teams.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

/** Tasks of the teams. The assignee is always a member of the same team. */
export const tasks = pgTable(
  "tasks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    status: taskStatus("status").notNull().default("todo"),
    assigneeId: text("assignee_id"),
    createdBy: text("created_by").notNull(),
    createdAt,
  },
  (table) => [
    uniqueIndex("tasks_team_id_number_idx").on(table.teamId, table.number),
    unique("tasks_team_id_id_unique").on(table.teamId, table.id),
    index("tasks_team_id_status_number_idx").on(
      table.teamId,
      table.status,
      table.number,
    ),
    foreignKey({
      name: "tasks_assignee_fk",
      columns: [table.teamId, table.assigneeId],
      foreignColumns: [members.teamId, members.userId],
    }),
  ],
);

/** Files of the tasks. Their contents are in the object storage. */
export const files = pgTable(
  "files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    teamId: uuid("team_id").notNull(),
    taskId: uuid("task_id").notNull(),
    name: text("name").notNull(),
    type: text("type").notNull(),
    size: bigint("size", { mode: "number" }).notNull(),
    uploadedBy: text("uploaded_by").notNull(),
    createdAt,
  },
  (table) => [
    index("files_team_id_task_id_idx").on(table.teamId, table.taskId),
    foreignKey({
      name: "files_task_fk",
      columns: [table.teamId, table.taskId],
      foreignColumns: [tasks.teamId, tasks.id],
    }).onDelete("cascade"),
  ],
);
