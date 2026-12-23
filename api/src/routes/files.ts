/**
 * @see https://elysiajs.com/essential/life-cycle.html#parse
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Disposition
 */
import { and, asc, eq } from "drizzle-orm";
import { Elysia, t } from "elysia";
import { db } from "../db/client";
import { files, tasks } from "../db/schema";
import { memberPlugin, taskParams, teamParams } from "../member";
import {
  deleteObjects,
  fileKey,
  getObject,
  MAX_FILE_SIZE,
  putObject,
} from "../storage";
import { isTask } from "./tasks";

/** Type of a file for which the browser reports none. */
const UNKNOWN_TYPE = "application/octet-stream";

/** Fields of a file that the API returns. */
const fields = {
  id: files.id,
  name: files.name,
  type: files.type,
  size: files.size,
  createdAt: files.createdAt,
};

const fileParams = t.Object({
  teamId: teamParams.properties.teamId,
  fileId: t.String({ format: "uuid" }),
});

/** Condition that selects a file of a team. */
function isFile(teamId: string, id: string) {
  return and(eq(files.teamId, teamId), eq(files.id, id));
}

/** Encodes a file name for the Content-Disposition header. */
function encodeFileName(name: string): string {
  return encodeURIComponent(name.toWellFormed()).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

/** Routes of the files of the tasks. Their contents pass through the API, which checks the membership. */
export const fileRoutes = new Elysia({ prefix: "/teams/:teamId" })
  .use(memberPlugin)
  .get(
    "/tasks/:taskId/files",
    ({ params: { teamId, taskId } }) =>
      db
        .select(fields)
        .from(files)
        .where(and(eq(files.teamId, teamId), eq(files.taskId, taskId)))
        .orderBy(asc(files.createdAt), asc(files.id)),
    { params: taskParams, memberOnly: "member" },
  )
  .post(
    "/tasks/:taskId/files",
    async ({ params: { teamId, taskId }, query, userId, request, status }) => {
      const body = await request.arrayBuffer();
      if (body.byteLength > MAX_FILE_SIZE) {
        return status(413, { error: "file_too_large" });
      }
      if ((await db.$count(tasks, isTask(teamId, taskId))) === 0) {
        return status(404, { error: "task_not_found" });
      }
      const id = crypto.randomUUID();
      const key = fileKey(teamId, id);
      await putObject(key, body);
      try {
        const [file] = await db
          .insert(files)
          .values({
            id,
            teamId,
            taskId,
            name: query.name,
            type: request.headers.get("content-type") || UNKNOWN_TYPE,
            size: body.byteLength,
            uploadedBy: userId,
          })
          .returning(fields);
        return status(201, file);
      } catch (error) {
        await deleteObjects([key]);
        throw error;
      }
    },
    {
      params: taskParams,
      memberOnly: "member",
      parse: "none",
      query: t.Object({ name: t.String({ minLength: 1, maxLength: 255 }) }),
    },
  )
  .get(
    "/files/:fileId",
    async ({ params: { teamId, fileId }, status }) => {
      const [file] = await db
        .select(fields)
        .from(files)
        .where(isFile(teamId, fileId));
      if (!file) {
        return status(404, { error: "file_not_found" });
      }
      return new Response(await getObject(fileKey(teamId, fileId)), {
        headers: {
          "content-type": UNKNOWN_TYPE,
          "content-length": String(file.size),
          "content-disposition": `attachment; filename*=UTF-8''${encodeFileName(file.name)}`,
          "cache-control": "private, no-store",
          "x-content-type-options": "nosniff",
        },
      });
    },
    { params: fileParams, memberOnly: "member" },
  )
  .delete(
    "/files/:fileId",
    async ({ params: { teamId, fileId }, status }) => {
      const rows = await db
        .delete(files)
        .where(isFile(teamId, fileId))
        .returning({ id: files.id });
      if (rows.length === 0) {
        return status(404, { error: "file_not_found" });
      }
      await deleteObjects([fileKey(teamId, fileId)]);
      return status(204);
    },
    { params: fileParams, memberOnly: "member" },
  );
