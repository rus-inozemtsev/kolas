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

/** Kinds of the rows that the devices copy. */
export const recordKind = pgEnum("record_kind", [
  "team",
  "member",
  "task",
  "file",
]);

const createdAt = timestamp("created_at", { withTimezone: true })
  .notNull()
  .defaultNow();

/** Number of the last change of a row among all changes of its team. */
const revision = integer("revision").notNull();

/** Teams. Each team numbers its tasks and its changes on its own. */
export const teams = pgTable("teams", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  /** Number of the last change of the name. */
  revision: integer("revision").notNull().default(1),
  lastRevision: integer("last_revision").notNull().default(1),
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
    revision,
    createdAt,
  },
  (table) => [
    primaryKey({ columns: [table.teamId, table.userId] }),
    index("members_user_id_idx").on(table.userId),
    index("members_team_id_revision_idx").on(table.teamId, table.revision),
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
    revision,
    createdAt,
  },
  (table) => [
    uniqueIndex("tasks_team_id_number_idx").on(table.teamId, table.number),
    index("tasks_team_id_revision_idx").on(table.teamId, table.revision),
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
    revision,
    createdAt,
  },
  (table) => [
    index("files_team_id_task_id_idx").on(table.teamId, table.taskId),
    index("files_team_id_revision_idx").on(table.teamId, table.revision),
    foreignKey({
      name: "files_task_fk",
      columns: [table.teamId, table.taskId],
      foreignColumns: [tasks.teamId, tasks.id],
    }).onDelete("cascade"),
  ],
);

/** Deleted rows of the teams, by which the devices remove their copies. */
export const deletions = pgTable(
  "deletions",
  {
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    kind: recordKind("kind").notNull(),
    recordId: text("record_id").notNull(),
    revision,
  },
  (table) => [
    primaryKey({ columns: [table.teamId, table.kind, table.recordId] }),
    index("deletions_team_id_revision_idx").on(table.teamId, table.revision),
  ],
);

/** Changes that the devices have sent, by which the service recognizes a repeated one. */
export const appliedChanges = pgTable(
  "applied_changes",
  {
    id: uuid("id").primaryKey(),
    /** Revision that the change gave to its record, or null if the device did not know the previous one. */
    revision: integer("revision"),
    createdAt,
  },
  (table) => [index("applied_changes_created_at_idx").on(table.createdAt)],
);
