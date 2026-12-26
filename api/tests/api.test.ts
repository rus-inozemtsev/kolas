/**
 * @see https://bun.sh/docs/test
 * @see https://elysiajs.com/patterns/unit-test.html
 * @see https://github.com/panva/jose/blob/main/docs/jwt/sign/classes/SignJWT.md
 */
import { afterAll, beforeAll, expect, test } from "bun:test";
import { migrate } from "drizzle-orm/bun-sql/migrator";
import { decodeJwt, exportJWK, generateKeyPair, SignJWT } from "jose";

const ORIGIN = "https://kolas.test";
const ISSUER = "https://account.test/api/auth";
const PREVIOUS_ISSUER = "https://auth.test/api/auth";

const { publicKey, privateKey } = await generateKeyPair("EdDSA");

/** Languages that the users chose. */
const languages = new Map<string, string>();

/** Users whose access tokens the auth API rejects. */
const rejectedUsers = new Set<string>();

/** Returns the user of a session. */
const sessionUser = (request: Request) =>
  request.headers.get("cookie")?.match(/session=(\w+)/)?.[1];

/** Returns the user of an access token without a check of the signature. */
const tokenUser = (request: Request) => {
  const token = request.headers.get("authorization")?.split(" ")[1];
  return token && decodeJwt(token).sub;
};

/** Auth API that accepts any user name as a session and knows one public key. */
const authServer = Bun.serve({
  port: 0,
  routes: {
    "/api/auth/jwks": async () =>
      Response.json({
        keys: [{ ...(await exportJWK(publicKey)), kid: "k", alg: "EdDSA" }],
      }),
    "/api/auth/get-session": (request) => {
      const user = sessionUser(request);
      return Response.json(
        user
          ? {
              user: {
                id: user,
                name: user,
                email: `${user}@a.test`,
                language: languages.get(user),
              },
            }
          : null,
      );
    },
    "/api/auth/oauth2/userinfo": (request) => {
      const user = tokenUser(request);
      return user && !rejectedUsers.has(user)
        ? Response.json({
            name: "Token User",
            email: "token@a.test",
            language: languages.get(user) ?? null,
          })
        : new Response(null, { status: 401 });
    },
    "/api/auth/oauth2/language": async (request) => {
      const { language } = await request.json();
      const user = tokenUser(request);
      if (!user || rejectedUsers.has(user)) {
        return new Response(null, { status: 401 });
      }
      languages.set(user, language);
      return Response.json({ language });
    },
    "/api/auth/update-user": async (request) => {
      const { language } = await request.json();
      languages.set(sessionUser(request) ?? "", language);
      return Response.json({ status: true });
    },
  },
});

process.env.AUTH_API_URL = authServer.url.href;
process.env.AUTH_ISSUER = `${ISSUER}, ${PREVIOUS_ISSUER}`;
process.env.PUBLIC_URL = ORIGIN;

const { app } = await import("../src/app");
const { db } = await import("../src/db/client");
const { createBucket, getObject } = await import("../src/storage");

/** Sends a request to the application on behalf of a user of the website. */
function request(
  user: string,
  method: string,
  path: string,
  body?: BodyInit,
  headers: Record<string, string> = {
    cookie: `session=${user}`,
    origin: ORIGIN,
  },
) {
  return app.handle(
    new Request(`${ORIGIN}/api${path}`, {
      method,
      headers: { "content-type": "application/json", ...headers },
      body,
    }),
  );
}

/** Sends JSON and decodes the answer. */
async function call(
  user: string,
  method: string,
  path: string,
  body?: unknown,
  headers?: Record<string, string>,
) {
  const response = await request(
    user,
    method,
    path,
    body === undefined ? undefined : JSON.stringify(body),
    headers,
  );
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

/** Creates a team and returns its identifier. */
async function createTeam(owner: string): Promise<string> {
  return (await call(owner, "POST", "/teams", { name: "Team" })).body.id;
}

/** Adds a user to a team with an invitation. */
async function join(owner: string, user: string, teamId: string) {
  const { body } = await call(owner, "POST", `/teams/${teamId}/invite`);
  return call(user, "POST", `/invites/${body.token}`);
}

/** Creates a task and returns it. */
async function createTask(user: string, teamId: string, title = "Task") {
  return (await call(user, "POST", `/teams/${teamId}/tasks`, { title })).body;
}

/** Uploads a file to a task. */
function upload(user: string, teamId: string, taskId: string, name: string) {
  return request(
    user,
    "POST",
    `/teams/${teamId}/tasks/${taskId}/files?name=${encodeURIComponent(name)}`,
    "contents",
    {
      cookie: `session=${user}`,
      origin: ORIGIN,
      "content-type": "text/html",
    },
  );
}

/** Returns a name that no other test uses. */
const unique = (name: string) => `${name}${crypto.randomUUID().slice(0, 8)}`;

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "drizzle" });
  await createBucket();
  await createBucket();
});
afterAll(() => authServer.stop(true));

test("rejects requests without a user and changes from another origin", async () => {
  expect((await call("", "GET", "/teams", undefined, {})).status).toBe(401);
  const headers = { cookie: "session=a", origin: "https://other.test" };
  const { status } = await call("a", "POST", "/teams", { name: "T" }, headers);
  expect(status).toBe(401);
});

/** Signs an access token of the Mac app. */
const sign = (audience: string, user = "tokenuser", issuer = ISSUER) =>
  new SignJWT({ azp: "kolas-desktop" })
    .setProtectedHeader({ alg: "EdDSA", kid: "k", typ: "at+jwt" })
    .setSubject(user)
    .setIssuer(issuer)
    .setAudience(audience)
    .setExpirationTime("5m")
    .sign(privateKey);

test("accepts the token of the Mac app from a cookie", async () => {
  const user = unique("t");
  const token = await sign(ORIGIN, user);
  const headers = {
    cookie: `theme=dark; __Host-kolas-token=${token}`,
    origin: ORIGIN,
  };
  const { body: account } = await call("", "GET", "/me", undefined, headers);
  expect(account).toMatchObject({ id: user, email: "token@a.test" });

  const name = { name: "Team" };
  const { body: team } = await call("", "POST", "/teams", name, headers);
  const members = `/teams/${team.id}/members`;
  expect(
    (await call("", "GET", members, undefined, headers)).body[0].name,
  ).toBe("Token User");

  const other = { ...headers, origin: "https://other.test" };
  expect((await call("", "POST", "/teams", name, other)).status).toBe(401);
  const wrong = { cookie: "__Host-kolas-token=x; session=a" };
  expect((await call("", "GET", "/me", undefined, wrong)).status).toBe(401);
});

test("accepts only access tokens issued for this service", async () => {
  const send = async (audience: string) =>
    (
      await call("", "GET", "/teams", undefined, {
        authorization: `Bearer ${await sign(audience)}`,
      })
    ).status;
  expect(await send(ORIGIN)).toBe(200);
  expect(await send("https://other.test")).toBe(401);
});

test("accepts access tokens of the listed issuers only", async () => {
  const send = async (issuer: string) =>
    (
      await call("", "GET", "/teams", undefined, {
        authorization: `Bearer ${await sign(ORIGIN, unique("t"), issuer)}`,
      })
    ).status;
  expect(await send(ISSUER)).toBe(200);
  expect(await send(PREVIOUS_ISSUER)).toBe(200);
  expect(await send("https://other.test/api/auth")).toBe(401);
  expect(await send(`${ISSUER}, ${PREVIOUS_ISSUER}`)).toBe(401);
});

test("asks the app for a new token if the auth API rejects the current one", async () => {
  const owner = unique("o");
  const user = unique("t");
  const teamId = await createTeam(owner);
  const { body: invite } = await call(owner, "POST", `/teams/${teamId}/invite`);
  const headers = { authorization: `Bearer ${await sign(ORIGIN, user)}` };
  const send = async (method: string, path: string, body?: unknown) =>
    (await call("", method, path, body, headers)).status;

  rejectedUsers.add(user);
  expect(await send("GET", "/me")).toBe(401);
  expect(await send("PATCH", "/me", { language: "be" })).toBe(401);
  expect(await send("POST", "/teams", { name: "Team" })).toBe(401);
  expect(await send("POST", `/invites/${invite.token}`)).toBe(401);
  rejectedUsers.delete(user);
  expect((await call("", "GET", "/teams", undefined, headers)).body).toEqual(
    [],
  );
  expect(await send("POST", `/invites/${invite.token}`)).toBe(200);
});

test("hides everything in a team from other users", async () => {
  const owner = unique("o");
  const stranger = unique("s");
  const teamId = await createTeam(owner);
  const ownTeamId = await createTeam(stranger);
  const task = await createTask(owner, teamId);
  const file = await (await upload(owner, teamId, task.id, "a.txt")).json();

  const paths = [
    ["PATCH", "", { name: "X" }],
    ["DELETE", ""],
    ["GET", "/members"],
    ["DELETE", `/members/${owner}`],
    ["POST", "/invite"],
    ["DELETE", "/invite"],
    ["GET", "/tasks"],
    ["POST", "/tasks", { title: "X" }],
    ["GET", `/tasks/${task.id}`],
    ["PATCH", `/tasks/${task.id}`, { title: "X" }],
    ["DELETE", `/tasks/${task.id}`],
    ["GET", `/tasks/${task.id}/files`],
    ["GET", `/files/${file.id}`],
    ["DELETE", `/files/${file.id}`],
  ] as const;
  for (const [method, path, body] of paths) {
    const { status } = await call(
      stranger,
      method,
      `/teams/${teamId}${path}`,
      body,
    );
    expect([method, path, status]).toEqual([method, path, 404]);
  }
  expect((await upload(stranger, teamId, task.id, "b")).status).toBe(404);

  const own = `/teams/${ownTeamId}`;
  const viaOwnTeam = [
    ["GET", `/tasks/${task.id}`],
    ["PATCH", `/tasks/${task.id}`, { title: "X" }],
    ["DELETE", `/tasks/${task.id}`],
    ["GET", `/files/${file.id}`],
    ["DELETE", `/files/${file.id}`],
  ] as const;
  for (const [method, path, body] of viaOwnTeam) {
    const { status } = await call(stranger, method, `${own}${path}`, body);
    expect([method, path, status]).toEqual([method, path, 404]);
  }
  expect((await upload(stranger, ownTeamId, task.id, "b")).status).toBe(404);
  expect(
    (await call(stranger, "GET", `${own}/tasks/${task.id}/files`)).body,
  ).toEqual([]);

  const teams = await call(stranger, "GET", "/teams");
  expect(teams.body.map(({ id }: { id: string }) => id)).toEqual([ownTeamId]);
  expect(
    (await call(owner, "GET", `/teams/${teamId}/tasks/${task.id}`)).body.title,
  ).toBe("Task");
});

test("lets a user be in several teams and limits members", async () => {
  const owner = unique("o");
  const user = unique("m");
  const teamId = await createTeam(owner);
  await createTeam(user);
  expect((await join(owner, user, teamId)).status).toBe(200);
  expect((await join(owner, user, teamId)).status).toBe(200);
  expect((await call(user, "GET", "/teams")).body).toHaveLength(2);

  const path = `/teams/${teamId}`;
  expect((await call(user, "PATCH", path, { name: "X" })).status).toBe(403);
  expect((await call(user, "DELETE", path)).status).toBe(403);
  expect((await call(user, "POST", `${path}/invite`)).status).toBe(403);
  const removeOwner = await call(user, "DELETE", `${path}/members/${owner}`);
  expect(removeOwner.status).toBe(403);
  const leave = await call(owner, "DELETE", `${path}/members/${owner}`);
  expect(leave.status).toBe(409);
});

test("replaces and revokes invitations", async () => {
  const owner = unique("o");
  const teamId = await createTeam(owner);
  const invite = async () =>
    (await call(owner, "POST", `/teams/${teamId}/invite`)).body.token;
  const first = await invite();
  const second = await invite();
  expect((await call("b", "GET", `/invites/${first}`)).status).toBe(404);
  expect((await call("b", "GET", `/invites/${second}`)).body).toEqual({
    name: "Team",
  });
  await call(owner, "DELETE", `/teams/${teamId}/invite`);
  expect((await call("b", "POST", `/invites/${second}`)).status).toBe(404);
});

test("numbers tasks inside a team, also when they are created together", async () => {
  const owner = unique("o");
  const teamId = await createTeam(owner);
  const tasks = await Promise.all(
    Array.from({ length: 8 }, () => createTask(owner, teamId)),
  );
  expect(tasks.map(({ number }) => number).sort()).toEqual([
    1, 2, 3, 4, 5, 6, 7, 8,
  ]);
});

test("assigns tasks only to members and frees them when a member leaves", async () => {
  const owner = unique("o");
  const user = unique("m");
  const teamId = await createTeam(owner);
  const task = await createTask(owner, teamId);
  const path = `/teams/${teamId}/tasks/${task.id}`;
  const assign = () => call(owner, "PATCH", path, { assigneeId: user });
  expect((await assign()).status).toBe(422);
  await join(owner, user, teamId);
  expect((await assign()).body.assigneeId).toBe(user);
  const list = `/teams/${teamId}/tasks?assignee=${user}`;
  expect((await call(owner, "GET", list)).body.items).toHaveLength(1);

  const leave = await call(user, "DELETE", `/teams/${teamId}/members/${user}`);
  expect(leave.status).toBe(204);
  expect((await call(owner, "GET", path)).body.assigneeId).toBeNull();
  expect((await call(user, "GET", path)).status).toBe(404);
});

test("keeps the language of the user in the account", async () => {
  const user = unique("o");
  const save = (language: string) => call(user, "PATCH", "/me", { language });
  expect((await save("be")).status).toBe(204);
  expect((await call(user, "GET", "/me")).body.language).toBe("be");
  expect((await save("xx")).status).toBe(422);
});

test("keeps the language that the user chose in the Mac app", async () => {
  const user = unique("o");
  const headers = {
    cookie: `__Host-kolas-token=${await sign(ORIGIN, user)}`,
    origin: ORIGIN,
  };
  const read = () => call(user, "GET", "/me", undefined, headers);
  expect((await read()).body.language).toBeNull();
  const change = { language: "ru" };
  const saved = await call(user, "PATCH", "/me", change, headers);
  expect(saved.status).toBe(204);
  expect((await read()).body.language).toBe("ru");
});

test("counts all tasks, the tasks of the user and the tasks of a list", async () => {
  const owner = unique("o");
  const teamId = await createTeam(owner);
  const path = `/teams/${teamId}/tasks`;
  await createTask(owner, teamId);
  await createTask(owner, teamId);
  await call(owner, "POST", path, { title: "Mine", assigneeId: owner });
  const list = await call(owner, "GET", `${path}?status=todo&limit=2`);
  expect(list.body).toMatchObject({ hasMore: true, total: 3 });
  expect(list.body.items).toHaveLength(2);
  const { body } = await call(owner, "GET", `${path}/count`);
  expect(body.mine).toBe(1);
  expect(body.all).toBe(3);
  expect((await call(owner, "GET", `${path}?limit=0`)).status).toBe(422);
  expect((await call(unique("x"), "GET", `${path}/count`)).status).toBe(404);
});

test("filters by status and searches by all words", async () => {
  const owner = unique("o");
  const teamId = await createTeam(owner);
  const path = `/teams/${teamId}/tasks`;
  await call(owner, "POST", path, { title: "Купіць Лён", description: "100%" });
  await call(owner, "POST", path, { title: "Лён", status: "done" });
  const count = async (query: string) =>
    (await call(owner, "GET", `${path}?${query}`)).body.items.length;
  expect(await count("status=todo")).toBe(1);
  expect(await count(`q=${encodeURIComponent("лён 100%")}`)).toBe(1);
  expect(await count(`q=${encodeURIComponent("лён")}`)).toBe(2);
  expect((await call(owner, "GET", `${path}?status=x`)).status).toBe(422);
});

test("stores files, counts them and deletes them with the task", async () => {
  const owner = unique("o");
  const teamId = await createTeam(owner);
  const task = await createTask(owner, teamId);
  await createTask(owner, teamId, "Without files");
  const name = "Справаздача (1).html";
  const file = await (await upload(owner, teamId, task.id, name)).json();
  await upload(owner, teamId, task.id, "second");
  expect(file).toMatchObject({ name, size: 8 });

  const response = await request(
    owner,
    "GET",
    `/teams/${teamId}/files/${file.id}`,
  );
  expect(await response.text()).toBe("contents");
  expect(response.headers.get("content-type")).toBe("application/octet-stream");
  const disposition = response.headers.get("content-disposition") ?? "";
  expect(disposition).toStartWith("attachment");
  expect(decodeURIComponent(disposition)).toEndWith(name);

  const list = await call(owner, "GET", `/teams/${teamId}/tasks`);
  expect(
    list.body.items.map(({ fileCount }: { fileCount: number }) => fileCount),
  ).toEqual([0, 2]);

  const path = `/teams/${teamId}/tasks/${task.id}`;
  expect((await call(owner, "DELETE", path)).status).toBe(204);
  await expect(getObject(`${teamId}/${file.id}`)).rejects.toThrow("404");
});

test("rejects a large file, also without a declared size", async () => {
  const owner = unique("a");
  const teamId = await createTeam(owner);
  const { id } = await createTask(owner, teamId);
  const path = `/teams/${teamId}/tasks/${id}/files`;
  const part = new Uint8Array(20 * 1024 * 1024);
  let sent = 0;
  const body = new ReadableStream({
    pull(controller) {
      sent += 1;
      controller.enqueue(part);
      if (sent === 10) {
        controller.close();
      }
    },
  });
  const response = await request(owner, "POST", `${path}?name=a`, body);
  expect(response.status).toBe(413);
  expect(sent).toBeLessThan(10);
  expect((await call(owner, "GET", path)).body).toEqual([]);
});

test("deletes a team with everything in it", async () => {
  const owner = unique("o");
  const user = unique("m");
  const teamId = await createTeam(owner);
  await join(owner, user, teamId);
  const task = await createTask(owner, teamId);
  await call(owner, "PATCH", `/teams/${teamId}/tasks/${task.id}`, {
    assigneeId: user,
  });
  const file = await (await upload(owner, teamId, task.id, "a")).json();
  expect((await call(owner, "DELETE", `/teams/${teamId}`)).status).toBe(204);
  expect((await call(user, "GET", "/teams")).body).toEqual([]);
  await expect(getObject(`${teamId}/${file.id}`)).rejects.toThrow("404");
});

/** Change of a task from a device. */
function change(
  teamId: string,
  type: "create" | "update" | "delete" | "restore",
  record: string,
  fields: Record<string, unknown> = {},
  known: { base?: number; after?: string[] } = {},
) {
  return {
    ...known,
    id: crypto.randomUUID(),
    type,
    scope: teamId,
    kind: "task",
    record,
    fields,
    createdAt: Date.now(),
  };
}

/** Exchanges the changes of a device with the service. */
async function exchange(
  user: string,
  changes: ReturnType<typeof change>[] = [],
  cursors: Record<string, number> = {},
) {
  const body = { account: user, changes, cursors };
  return call(user, "POST", "/sync", body);
}

test("exchanges the tasks that were created without a connection", async () => {
  const owner = unique("a");
  const teamId = await createTeam(owner);
  const id = crypto.randomUUID();
  const created = change(teamId, "create", id, { title: " Offline " });
  const { body: first } = await exchange(owner, [created]);
  expect(first.rejected).toEqual([]);
  const [scope] = first.scopes;
  expect(scope).toMatchObject({ id: teamId, isReset: true, hasMore: false });
  expect(scope.rows.map(({ kind }: { kind: string }) => kind).sort()).toEqual([
    "member",
    "task",
    "team",
  ]);
  const task = scope.rows.find(({ kind }: { kind: string }) => kind === "task");
  expect(task).toMatchObject({
    id,
    fields: { title: "Offline", number: 1, status: "todo" },
  });

  const { body: again } = await exchange(owner, [created], {
    [teamId]: scope.revision,
  });
  expect(again).toEqual({
    rejected: [],
    scopes: [
      {
        id: teamId,
        revision: scope.revision,
        isReset: false,
        hasMore: false,
        rows: [],
      },
    ],
  });
});

test("changes a task whose creation comes again with other fields", async () => {
  const owner = unique("a");
  const member = unique("b");
  const teamId = await createTeam(owner);
  await join(owner, member, teamId);
  const id = crypto.randomUUID();
  await exchange(owner, [change(teamId, "create", id, { title: "One" })]);
  const again = change(teamId, "create", id, { title: "Two", status: "done" });
  expect((await exchange(owner, [again])).body.rejected).toEqual([]);
  const { body: task } = await call(
    owner,
    "GET",
    `/teams/${teamId}/tasks/${id}`,
  );
  expect(task).toMatchObject({ number: 1, title: "Two", status: "done" });

  const foreign = change(teamId, "create", id, { title: "Three" });
  expect((await exchange(member, [foreign])).body.rejected).toEqual([
    { id: foreign.id, error: "invalid_change" },
  ]);
  await exchange(member, [change(teamId, "delete", id)]);
  const late = change(teamId, "create", id, { title: "Four" });
  expect((await exchange(owner, [late])).body.rejected).toEqual([
    { id: late.id, error: "not_found" },
  ]);
});

test("merges the changes of two members by fields", async () => {
  const owner = unique("a");
  const member = unique("b");
  const teamId = await createTeam(owner);
  await join(owner, member, teamId);
  const { id } = await createTask(owner, teamId);
  await exchange(owner, [change(teamId, "update", id, { title: "New" })]);
  await exchange(member, [
    change(teamId, "update", id, { status: "done", assigneeId: "stranger" }),
  ]);
  const { body } = await call(owner, "GET", `/teams/${teamId}/tasks/${id}`);
  expect(body).toMatchObject({
    title: "New",
    status: "done",
    assigneeId: null,
  });
});

test("sends the deletions and frees the tasks of a removed member", async () => {
  const owner = unique("a");
  const member = unique("b");
  const teamId = await createTeam(owner);
  await join(owner, member, teamId);
  const kept = await createTask(owner, teamId);
  const removed = await createTask(owner, teamId);
  const path = `/teams/${teamId}`;
  await call(owner, "PATCH", `${path}/tasks/${kept.id}`, {
    assigneeId: member,
  });
  const file = await (await upload(owner, teamId, removed.id, "a.txt")).json();
  const { body: before } = await exchange(owner);
  const cursors = { [teamId]: before.scopes[0].revision };

  await exchange(owner, [change(teamId, "delete", removed.id)]);
  await call(owner, "DELETE", `${path}/members/${member}`);
  const { body: after } = await exchange(owner, [], cursors);
  const news = after.scopes[0];
  expect(news.isReset).toBe(false);
  const deleted = news.rows.filter(
    ({ fields }: { fields: unknown }) => fields === null,
  );
  expect(deleted.map(({ id }: { id: string }) => id).sort()).toEqual(
    [removed.id, file.id, member].sort(),
  );
  expect(
    news.rows.find(({ id }: { id: string }) => id === kept.id).fields
      .assigneeId,
  ).toBeNull();
  const revisions = news.rows.map(
    ({ revision }: { revision: number }) => revision,
  );
  expect(new Set(revisions).size).toBe(revisions.length);
});

test("does not accept the changes of a removed member", async () => {
  const owner = unique("a");
  const member = unique("b");
  const teamId = await createTeam(owner);
  await join(owner, member, teamId);
  const { id } = await createTask(owner, teamId, "Before");
  await call(owner, "DELETE", `/teams/${teamId}/members/${member}`);
  const update = change(teamId, "update", id, { title: "After" });
  const { body } = await exchange(member, [update], { [teamId]: 1 });
  expect(body).toEqual({
    rejected: [{ id: update.id, error: "no_access" }],
    scopes: [],
  });
  const { body: task } = await call(
    owner,
    "GET",
    `/teams/${teamId}/tasks/${id}`,
  );
  expect(task.title).toBe("Before");
});

test("protects the exchange from wrong accounts, records and fields", async () => {
  const owner = unique("a");
  const other = unique("b");
  const teamId = await createTeam(owner);
  const otherTeam = await createTeam(other);
  const { id } = await createTask(other, otherTeam, "Foreign");
  const wrong = { account: other, changes: [], cursors: {} };
  expect((await call(owner, "POST", "/sync", wrong)).status).toBe(409);
  expect((await call("", "POST", "/sync", wrong, {})).status).toBe(401);

  const { body } = await exchange(owner, [
    change(teamId, "update", id, { title: "Mine" }),
    change(teamId, "create", id, { title: "Mine" }),
    change(teamId, "create", crypto.randomUUID(), { title: " " }),
    { ...change(teamId, "update", teamId, { name: "x" }), kind: "team" },
  ]);
  expect(body.rejected.map(({ error }: { error: string }) => error)).toEqual([
    "not_found",
    "invalid_change",
    "invalid_change",
    "invalid_change",
  ]);
  const path = `/teams/${otherTeam}/tasks/${id}`;
  expect((await call(other, "GET", path)).body.title).toBe("Foreign");
});

test("keeps a task that was deleted on one device and changed on another", async () => {
  const owner = unique("a");
  const teamId = await createTeam(owner);
  const { id } = await createTask(owner, teamId, "One");
  await createTask(owner, teamId, "Next");
  const path = `/teams/${teamId}/tasks/${id}`;
  const { body: first } = await exchange(owner);
  const base = first.scopes[0].revision;
  const { fields } = first.scopes[0].rows.find(
    (row: { id: string }) => row.id === id,
  );

  await exchange(owner, [
    change(teamId, "update", id, { title: "Two" }, { base }),
  ]);
  const early = change(teamId, "delete", id, {}, { base });
  const refused = [{ id: early.id, error: "changed" }];
  expect((await exchange(owner, [early])).body.rejected).toEqual(refused);
  expect((await exchange(owner, [early])).body.rejected).toEqual(refused);
  expect((await call(owner, "GET", path)).body.title).toBe("Two");

  await exchange(owner, [change(teamId, "delete", id)]);
  const late = change(teamId, "update", id, { status: "done" }, { base });
  expect((await exchange(owner, [late])).body.rejected).toEqual([
    { id: late.id, error: "not_found" },
  ]);
  const restored = change(teamId, "restore", id, fields);
  const { body: answer } = await exchange(owner, [restored, late], {
    [teamId]: base,
  });
  expect(answer.rejected).toEqual([]);
  const rows = answer.scopes[0].rows.filter(
    (row: { id: string }) => row.id === id,
  );
  expect(rows).toHaveLength(1);
  expect(rows[0].fields).toMatchObject({
    title: "One",
    status: "done",
    number: 1,
    createdAt: fields.createdAt,
  });
});

test("deletes a task after the own changes of the device", async () => {
  const owner = unique("a");
  const teamId = await createTeam(owner);
  const { id } = await createTask(owner, teamId, "One");
  const base = (await exchange(owner)).body.scopes[0].revision;
  const path = `/teams/${teamId}/tasks/${id}`;

  const own = change(teamId, "update", id, { title: "Two" }, { base });
  const known = { base, after: [own.id] };
  await exchange(owner, [own, change(teamId, "delete", id, {}, known)]);
  expect((await call(owner, "GET", path)).status).toBe(404);
});

test("does not delete a change that came before the own one", async () => {
  const owner = unique("a");
  const teamId = await createTeam(owner);
  const { id } = await createTask(owner, teamId, "One");
  const base = (await exchange(owner)).body.scopes[0].revision;

  await call(owner, "PATCH", `/teams/${teamId}/tasks/${id}`, { title: "Two" });
  const own = change(teamId, "update", id, { status: "done" }, { base });
  const known = { base, after: [own.id] };
  const removal = change(teamId, "delete", id, {}, known);
  expect((await exchange(owner, [own, removal])).body.rejected).toEqual([
    { id: removal.id, error: "changed" },
  ]);
});

test("restores only the tasks that were deleted in the same team", async () => {
  const owner = unique("a");
  const other = unique("b");
  const teamId = await createTeam(owner);
  const otherTeam = await createTeam(other);
  const { id } = await createTask(other, otherTeam, "Foreign");
  await exchange(other, [change(otherTeam, "delete", id)]);
  const fields = {
    title: "Mine",
    number: 1,
    createdAt: new Date().toISOString(),
  };
  const { body } = await exchange(owner, [
    change(teamId, "restore", id, fields),
    change(teamId, "restore", crypto.randomUUID(), fields),
    change(teamId, "restore", id, { status: "done" }),
    change(otherTeam, "restore", id, fields),
  ]);
  expect(body.rejected.map(({ error }: { error: string }) => error)).toEqual([
    "invalid_change",
    "invalid_change",
    "invalid_change",
    "no_access",
  ]);
});

test("refuses to restore a task whose identifier another team has taken", async () => {
  const owner = unique("a");
  const other = unique("b");
  const teamId = await createTeam(owner);
  const otherTeam = await createTeam(other);
  const { id } = await createTask(owner, teamId);
  await exchange(owner, [change(teamId, "delete", id)]);
  await exchange(other, [change(otherTeam, "create", id, { title: "Taken" })]);
  const restored = change(teamId, "restore", id, { title: "Mine" });
  const { status, body } = await exchange(owner, [restored]);
  expect(status).toBe(200);
  expect(body.rejected).toEqual([{ id: restored.id, error: "invalid_change" }]);
});

test("restores a task without a number and with a wrong time", async () => {
  const owner = unique("a");
  const teamId = await createTeam(owner);
  const { id } = await createTask(owner, teamId);
  await exchange(owner, [change(teamId, "delete", id)]);
  const fields = { title: "Back", createdAt: "-200000-01-01T00:00:00.000Z" };
  const { body } = await exchange(owner, [
    change(teamId, "restore", id, fields),
  ]);
  expect(body.rejected).toEqual([]);
  const { body: task } = await call(
    owner,
    "GET",
    `/teams/${teamId}/tasks/${id}`,
  );
  expect(task).toMatchObject({ title: "Back", number: 2 });
});

test("accepts extra fields in the exchange after a request to the tasks", async () => {
  const user = unique("w");
  const scope = await createTeam(user);
  const { id } = await createTask(user, scope);
  await call(user, "PATCH", `/teams/${scope}/tasks/${id}`, { status: "doing" });
  const createdAt = new Date().toISOString();
  const changes = [
    { type: "create", record: crypto.randomUUID(), title: "New" },
    { type: "update", record: id, title: "Changed" },
  ].map(({ type, record, title }) => ({
    id: crypto.randomUUID(),
    type,
    scope,
    kind: "task",
    record,
    fields: { title, createdAt },
    createdAt: Date.now(),
  }));
  const { body } = await call(user, "POST", "/sync", {
    account: user,
    changes,
    cursors: {},
  });
  expect(body.rejected).toEqual([]);
});
