/**
 * @see https://bun.sh/docs/test
 */
import { beforeEach, expect, test } from "bun:test";
import {
  createSyncClient,
  ExchangeError,
  type ExchangeFailure,
  type Storage,
} from "../src/client";
import {
  type Change,
  CHANGED,
  type ExchangeRequest,
  NO_ACCESS,
  NOT_FOUND,
  type Row,
} from "../src/protocol";
import { answerExchange, type ServerAdapter } from "../src/server";
import { applyBatch, emptyState, readRecords, type State } from "../src/state";

interface Account {
  id: string;
}

/** Scope of the server in memory. */
interface ServerScope {
  users: Set<string>;
  revision: number;
  rows: Map<string, Row>;
}

let scopes: Map<string, ServerScope>;
/** Applied changes with the revisions that they gave to their records. */
let applied: Map<string, number | null>;
let failure: ExchangeFailure | null;
/** Tells whether the server loses its answer after it has applied the changes. */
let isAnswerLost: boolean;
/** Tells whether the server refuses to restore the records. */
let isRestorationRejected: boolean;

beforeEach(() => {
  scopes = new Map([
    ["s", { users: new Set(["a", "b"]), revision: 0, rows: new Map() }],
    ["other", { users: new Set(["b"]), revision: 0, rows: new Map() }],
  ]);
  applied = new Map();
  failure = null;
  isAnswerLost = false;
  isRestorationRejected = false;
});

/** Access to the scopes in memory. */
const adapter: ServerAdapter<string> = {
  listScopes: async (user) =>
    [...scopes].filter(([, { users }]) => users.has(user)).map(([id]) => id),
  apply: async (_, change: Change) => {
    const scope = scopes.get(change.scope);
    if (!scope || applied.has(change.id)) {
      return null;
    }
    if (change.fields.title === "Wrong") {
      return "invalid_change";
    }
    const known = scope.rows.get(change.record);
    const isKnown =
      !known?.fields ||
      known.revision <= (change.base ?? -1) ||
      !!change.after?.some((id) => applied.get(id) === known.revision);
    if (change.type === "delete" && !isKnown) {
      return CHANGED;
    }
    if (change.type === "update" && !known?.fields) {
      return NOT_FOUND;
    }
    if (change.type === "restore" && isRestorationRejected) {
      return "invalid_change";
    }
    if (change.type === "restore" && known?.fields) {
      applied.set(change.id, isKnown ? known.revision : null);
      return null;
    }
    if (change.type === "create" && known) {
      return "invalid_change";
    }
    scope.revision += 1;
    applied.set(change.id, isKnown ? scope.revision : null);
    scope.rows.set(change.record, {
      kind: change.kind,
      id: change.record,
      revision: scope.revision,
      fields:
        change.type === "delete"
          ? null
          : { ...known?.fields, ...change.fields },
    });
    return null;
  },
  readRevision: async (id) => scopes.get(id)?.revision ?? null,
  readRows: async (id, after, upTo, limit) =>
    [...(scopes.get(id)?.rows.values() ?? [])]
      .filter(({ revision }) => revision > after && revision <= upTo)
      .sort((a, b) => a.revision - b.revision)
      .slice(0, limit),
};

/** Storage in memory that several clients can share. */
function memoryStorage(): Storage<Account> & { state: State<Account> } {
  const storage = {
    state: emptyState<Account>(),
    load: async () => structuredClone(storage.state),
    write: async (batch: Parameters<Storage<Account>["write"]>[0]) => {
      storage.state = applyBatch(storage.state, structuredClone(batch));
    },
    erase: async () => {
      storage.state = emptyState();
    },
  };
  return storage;
}

/** Creates a client of a user whose data is loaded. */
async function connect(user: string, storage = memoryStorage()) {
  const rejected: string[] = [];
  /** Number of the exchange whose answer is lost, counted from the first one. */
  const transportCalls = { count: 0, loseAt: 0 };
  const client = createSyncClient<Account>({
    storage,
    transport: async (request: ExchangeRequest) => {
      if (failure) {
        throw new ExchangeError(failure);
      }
      if (request.account !== user) {
        throw new ExchangeError("accountChanged");
      }
      const answer = await answerExchange(
        adapter,
        user,
        structuredClone(request),
      );
      transportCalls.count += 1;
      if (isAnswerLost || transportCalls.count === transportCalls.loseAt) {
        isAnswerLost = false;
        throw new ExchangeError("offline");
      }
      return answer;
    },
    onReject: (items) => rejected.push(...items.map(({ error }) => error)),
  });
  await client.load();
  await client.setAccount({ id: user });
  const read = (scope = "s") => readRecords(client.getSnapshot(), scope, "k");
  return { client, storage, rejected, read, transportCalls };
}

test("shows a change at once and delivers it to another device", async () => {
  const a = await connect("a");
  const b = await connect("b");
  a.client.create("s", "k", "1", { title: "One" });
  expect(a.read()).toEqual([{ id: "1", title: "One" }]);
  await a.client.exchange();
  await b.client.exchange();
  expect(b.read()).toEqual([{ id: "1", title: "One" }]);
  expect(a.client.getSnapshot()).toMatchObject({ status: "synced", queue: [] });
});

test("keeps the changes without a connection, also after a restart", async () => {
  const a = await connect("a");
  failure = "offline";
  a.client.create("s", "k", "1", { title: "One" });
  a.client.update("s", "k", "1", { title: "Two" });
  await a.client.exchange();
  expect(a.client.getSnapshot().status).toBe("offline");
  await a.client.settle();

  const again = await connect("a", a.storage);
  expect(again.read()).toEqual([{ id: "1", title: "Two" }]);
  failure = null;
  await again.client.exchange();
  expect(scopes.get("s")?.rows.get("1")?.fields).toEqual({ title: "Two" });
});

test("merges the fields of two devices, and the later change of one field wins", async () => {
  const a = await connect("a");
  const b = await connect("b");
  a.client.create("s", "k", "1", { title: "One", status: "todo" });
  await a.client.exchange();
  await b.client.exchange();

  a.client.update("s", "k", "1", { title: "From a" });
  b.client.update("s", "k", "1", { status: "done" });
  await a.client.exchange();
  await b.client.exchange();
  await a.client.exchange();
  const merged = [{ id: "1", title: "From a", status: "done" }];
  expect(a.read()).toEqual(merged);
  expect(b.read()).toEqual(merged);

  a.client.update("s", "k", "1", { title: "First" });
  b.client.update("s", "k", "1", { title: "Last" });
  await a.client.exchange();
  await b.client.exchange();
  await a.client.exchange();
  expect(a.read()[0].title).toBe("Last");
});

test("does not apply a change twice when the answer is lost", async () => {
  const a = await connect("a");
  const b = await connect("b");
  a.client.create("s", "k", "1", { title: "One" });
  isAnswerLost = true;
  await a.client.exchange();
  expect(a.client.getSnapshot().queue).toHaveLength(1);
  await b.client.exchange();
  b.client.update("s", "k", "1", { title: "Two" });
  await b.client.exchange();
  await a.client.exchange();
  expect(a.read()).toEqual([{ id: "1", title: "Two" }]);
});

test("keeps a change of a new record whose creation has lost its answer", async () => {
  const a = await connect("a");
  a.client.create("s", "k", "1", { title: "One", text: "" });
  isAnswerLost = true;
  await a.client.exchange();
  a.client.update("s", "k", "1", { title: "Two" });
  a.client.update("s", "k", "1", { text: "More" });
  await a.client.settle();
  const restarted = await connect("a", a.storage);
  restarted.client.update("s", "k", "1", { title: "Three" });
  expect(restarted.client.getSnapshot().queue.map(({ type }) => type)).toEqual([
    "create",
    "update",
  ]);
  await restarted.client.exchange();
  expect(restarted.rejected).toEqual([]);
  expect(restarted.read()).toEqual([{ id: "1", title: "Three", text: "More" }]);
});

test("does not join a change that the closing page has sent", async () => {
  const a = await connect("a");
  a.client.create("s", "k", "1", { title: "One" });
  a.client.flush();
  a.client.update("s", "k", "1", { title: "Two" });
  await a.client.exchange();
  expect(a.rejected).toEqual([]);
  expect(a.read()).toEqual([{ id: "1", title: "Two" }]);
});

test("drops a scope with its changes when the user loses the access", async () => {
  const b = await connect("b");
  b.client.create("other", "k", "1", { title: "Secret" });
  await b.client.exchange();
  b.client.update("other", "k", "1", { title: "Offline" });
  b.client.create("s", "k", "2", { title: "Kept" });
  scopes.get("other")?.users.delete("b");
  await b.client.exchange();
  await b.client.settle();
  expect(b.rejected).toEqual([NO_ACCESS]);
  expect(b.read("other")).toEqual([]);
  expect([...b.storage.state.scopes.keys()]).toEqual(["s"]);
  expect(b.storage.state.queue).toEqual([]);
  expect(scopes.get("other")?.rows.get("1")?.fields?.title).toBe("Secret");
  expect(scopes.get("s")?.rows.get("2")?.fields?.title).toBe("Kept");
});

test("erases the data of another user", async () => {
  const a = await connect("a");
  a.client.create("s", "k", "1", { title: "One" });
  await a.client.settle();
  const b = await connect("b", a.storage);
  await b.client.settle();
  expect(b.read()).toEqual([]);
  expect(a.storage.state).toMatchObject({ account: { id: "b" }, queue: [] });
});

test("erases the data when the server knows another user", async () => {
  const a = await connect("a");
  a.client.create("s", "k", "1", { title: "One" });
  failure = "accountChanged";
  await a.client.exchange();
  await a.client.settle();
  expect(a.client.getSnapshot().account).toBeNull();
  expect(a.storage.state).toEqual(emptyState());
});

test("keeps everything when the sign-in has expired", async () => {
  const a = await connect("a");
  a.client.create("s", "k", "1", { title: "One" });
  failure = "signedOut";
  await a.client.exchange();
  expect(a.client.getSnapshot().status).toBe("signedOut");
  expect(a.read()).toHaveLength(1);
});

test("holds a deletion, so that the user can cancel it", async () => {
  const a = await connect("a");
  a.client.create("s", "k", "1", { title: "One" });
  await a.client.exchange();
  const id = a.client.remove("s", "k", "1", 60_000);
  expect(a.read()).toEqual([]);
  await a.client.exchange();
  expect(scopes.get("s")?.rows.get("1")?.fields).not.toBeNull();
  a.client.cancel(id);
  expect(a.read()).toHaveLength(1);

  a.client.remove("s", "k", "1");
  await a.client.exchange();
  expect(scopes.get("s")?.rows.get("1")?.fields).toBeNull();
  expect(a.read()).toEqual([]);
});

test("does not send a held deletion when another page closes", async () => {
  const a = await connect("a");
  a.client.create("s", "k", "1", { title: "One" });
  await a.client.exchange();
  const id = a.client.remove("s", "k", "1", 60_000);
  await a.client.settle();
  const other = await connect("a", a.storage);
  other.client.flush();
  await other.client.settle();
  a.client.cancel(id);
  await a.client.exchange();
  expect(a.read()).toEqual([{ id: "1", title: "One" }]);
});

test("sends its own held deletion when the page closes", async () => {
  const a = await connect("a");
  a.client.create("s", "k", "1", { title: "One" });
  await a.client.exchange();
  a.client.remove("s", "k", "1", 60_000);
  a.client.flush();
  await a.client.settle();
  expect(scopes.get("s")?.rows.get("1")?.fields).toBeNull();
});

test("does not return a change that another page has replaced", async () => {
  const a = await connect("a");
  a.client.create("s", "k", "1", { title: "One" });
  await a.client.settle();
  const other = await connect("a", a.storage);
  failure = "offline";
  const exchange = a.client.exchange();
  other.client.update("s", "k", "1", { title: "Two" });
  await exchange;
  await other.client.settle();
  const [mark] = a.client.getSnapshot().queue;
  other.client.receive({ sent: [mark?.id ?? ""] });
  expect(other.client.getSnapshot().queue).toHaveLength(1);
  failure = null;
  await other.client.exchange();
  expect(scopes.get("s")?.rows.get("1")?.fields).toEqual({ title: "Two" });
});

test("keeps a change made while the creation is on its way when the page closes", async () => {
  const storage = memoryStorage();
  const closing = createSyncClient<Account>({
    storage,
    transport: async (request, { isFinal }) =>
      isFinal
        ? answerExchange(adapter, "a", structuredClone(request))
        : new Promise(() => {}),
  });
  await closing.load();
  await closing.setAccount({ id: "a" });
  closing.create("s", "k", "1", { title: "One" });
  void closing.exchange();
  await Bun.sleep(1);
  closing.update("s", "k", "1", { title: "Two" });
  closing.flush();
  await closing.settle();
  const again = await connect("a", storage);
  await again.client.exchange();
  expect(again.read()).toEqual([{ id: "1", title: "Two" }]);
});

/** Creates two devices that both have the same record. */
async function connectTwo() {
  const a = await connect("a");
  const b = await connect("b");
  a.client.create("s", "k", "1", { title: "One", note: "x" });
  await a.client.exchange();
  await b.client.exchange();
  return { a, b };
}

test("a change brings back a record that another device has deleted", async () => {
  const { a, b } = await connectTwo();
  a.client.remove("s", "k", "1");
  await a.client.exchange();
  b.client.update("s", "k", "1", { title: "Two" });
  await b.client.exchange();
  await a.client.exchange();
  const record = { id: "1", title: "Two", note: "x" };
  expect(b.rejected).toEqual([]);
  expect(b.read()).toEqual([record]);
  expect(a.read()).toEqual([record]);
  expect(b.client.getSnapshot().queue).toEqual([]);
});

test("a deletion does not remove a change that the device did not know", async () => {
  const { a, b } = await connectTwo();
  a.client.remove("s", "k", "1");
  b.client.update("s", "k", "1", { title: "Two" });
  await b.client.exchange();
  await a.client.exchange();
  expect(a.rejected).toEqual([CHANGED]);
  expect(a.read()).toEqual([{ id: "1", title: "Two", note: "x" }]);
});

test("a deletion after the own change does not remove the change of another device", async () => {
  const { a, b } = await connectTwo();
  a.client.update("s", "k", "1", { note: "y" });
  a.client.remove("s", "k", "1");
  b.client.update("s", "k", "1", { title: "Two" });
  await b.client.exchange();
  await a.client.exchange();
  expect(a.read()).toEqual([{ id: "1", title: "Two", note: "y" }]);
});

test("deletes a record after the own changes that the server has not confirmed", async () => {
  const { a, b } = await connectTwo();
  a.client.update("s", "k", "1", { title: "Two" });
  a.client.remove("s", "k", "1");
  await a.client.exchange();
  await b.client.exchange();
  expect(a.rejected).toEqual([]);
  expect(a.read()).toEqual([]);
  expect(b.read()).toEqual([]);
});

test("brings a record back once when two devices have changed it", async () => {
  const { a, b } = await connectTwo();
  const c = await connect("a");
  await c.client.exchange();
  a.client.remove("s", "k", "1");
  await a.client.exchange();
  b.client.update("s", "k", "1", { title: "Two" });
  c.client.update("s", "k", "1", { note: "y" });
  await b.client.exchange();
  await c.client.exchange();
  expect(c.read()).toEqual([{ id: "1", title: "Two", note: "y" }]);
});

test("does not repeat a restoration that the server rejects", async () => {
  const { a, b } = await connectTwo();
  a.client.remove("s", "k", "1");
  await a.client.exchange();
  b.client.update("s", "k", "1", { title: "Two" });
  isRestorationRejected = true;
  await b.client.exchange();
  expect(b.rejected).toEqual(["invalid_change", NOT_FOUND]);
  expect(b.read()).toEqual([]);
});

test("does not bring back a record that both devices have deleted", async () => {
  const { a, b } = await connectTwo();
  b.client.remove("s", "k", "1");
  await b.client.exchange();
  a.client.update("s", "k", "1", { title: "Two" });
  a.client.remove("s", "k", "1");
  await a.client.exchange();
  await b.client.exchange();
  expect(a.rejected).toEqual([]);
  expect(a.read()).toEqual([]);
  expect(b.read()).toEqual([]);
});

test("restores a record with the changes whose answer was lost", async () => {
  const { a, b } = await connectTwo();
  a.client.update("s", "k", "1", { title: "Two" });
  isAnswerLost = true;
  await a.client.exchange();
  await b.client.exchange();
  b.client.remove("s", "k", "1");
  await b.client.exchange();
  a.client.update("s", "k", "1", { note: "y" });
  await a.client.exchange();
  await b.client.exchange();
  expect(b.read()).toEqual([{ id: "1", title: "Two", note: "y" }]);
});

test("restores a record whose creation has lost its answer", async () => {
  const a = await connect("a");
  const b = await connect("b");
  a.client.create("s", "k", "1", { title: "One" });
  isAnswerLost = true;
  await a.client.exchange();
  await b.client.exchange();
  b.client.remove("s", "k", "1");
  await b.client.exchange();
  a.client.update("s", "k", "1", { note: "y" });
  await a.client.exchange();
  expect(a.read()).toEqual([{ id: "1", title: "One", note: "y" }]);
});

test("restores a record again when it is deleted after a restoration", async () => {
  const { a, b } = await connectTwo();
  b.client.remove("s", "k", "1");
  await b.client.exchange();
  failure = "offline";
  a.client.update("s", "k", "1", { title: "Two" });
  await a.client.exchange();
  failure = null;
  a.transportCalls.loseAt = a.transportCalls.count + 2;
  await a.client.exchange();
  await b.client.exchange();
  expect(b.read()).toHaveLength(1);
  b.client.remove("s", "k", "1");
  await b.client.exchange();
  a.client.update("s", "k", "1", { note: "y" });
  await a.client.exchange();
  expect(a.read()).toEqual([{ id: "1", title: "Two", note: "y" }]);
});

test("restores a record without the change that the server rejects", async () => {
  const { a, b } = await connectTwo();
  b.client.remove("s", "k", "1");
  await b.client.exchange();
  failure = "offline";
  a.client.update("s", "k", "1", { title: "Wrong" });
  await a.client.exchange();
  failure = null;
  a.client.update("s", "k", "1", { note: "y" });
  await a.client.exchange();
  expect(a.rejected).toEqual(["invalid_change"]);
  expect(a.read()).toEqual([{ id: "1", title: "One", note: "y" }]);
});

test("a cancelled deletion returns the changed record", async () => {
  const { a, b } = await connectTwo();
  b.client.remove("s", "k", "1");
  await b.client.exchange();
  a.client.update("s", "k", "1", { title: "Two" });
  const removal = a.client.remove("s", "k", "1", 10_000);
  await a.client.exchange();
  expect(a.read()).toEqual([]);
  a.client.cancel(removal);
  expect(a.read()).toEqual([{ id: "1", title: "Two", note: "x" }]);
});

test("deletes a record that came with the page before the first exchange", async () => {
  const { a } = await connectTwo();
  const c = await connect("b");
  const row = scopes.get("s")?.rows.get("1") as Row;
  c.client.seed([{ scope: "s", rows: [row] }]);
  c.client.remove("s", "k", "1");
  await c.client.exchange();
  await a.client.exchange();
  expect(c.rejected).toEqual([]);
  expect(a.read()).toEqual([]);
});

test("remembers the time of the last successful exchange until the sign-out", async () => {
  const { client, storage } = await connect("a");
  failure = "offline";
  await client.exchange();
  expect(client.getSnapshot().syncedAt).toBeNull();
  failure = null;
  await client.exchange();
  await client.settle();
  expect(storage.state.syncedAt).toBeGreaterThan(0);
  await client.erase();
  expect(storage.state.syncedAt).toBeNull();
});

test("joins the changes of a record that have not been sent", async () => {
  const a = await connect("a");
  a.client.create("s", "k", "1", { title: "One" });
  a.client.update("s", "k", "1", { title: "Two" });
  a.client.update("s", "k", "1", { note: "x" });
  const { queue } = a.client.getSnapshot();
  expect(queue).toHaveLength(1);
  expect(queue[0]).toMatchObject({
    type: "create",
    fields: { title: "Two", note: "x" },
  });
});

test("keeps a change that the user makes during an exchange", async () => {
  const a = await connect("a");
  a.client.create("s", "k", "1", { title: "One" });
  const first = a.client.exchange();
  a.client.update("s", "k", "1", { title: "Two" });
  await first;
  expect(a.read()[0].title).toBe("Two");
  await a.client.exchange();
  expect(scopes.get("s")?.rows.get("1")?.fields).toEqual({ title: "Two" });
});

test("does not bring a deleted record back from old rows", () => {
  const row = { kind: "k", id: "1", revision: 3, fields: {} };
  const state = applyBatch(emptyState<Account>(), { cursors: { s: 5 } });
  const next = applyBatch(state, { rows: [{ scope: "s", rows: [row] }] });
  expect(readRecords(next, "s", "k")).toEqual([]);
});

test("receives a large scope in parts", async () => {
  const b = await connect("b");
  const scope = scopes.get("s");
  for (let revision = 1; scope && revision <= 4500; revision += 1) {
    const id = String(revision);
    scope.rows.set(id, { kind: "k", id, revision, fields: {} });
    scope.revision = revision;
  }
  await b.client.exchange();
  expect(b.read()).toHaveLength(4500);
  expect(b.client.getSnapshot().scopes.get("s")?.cursor).toBe(4500);
});
