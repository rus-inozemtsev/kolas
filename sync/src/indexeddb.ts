/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB
 * @see https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction
 */
import type { Storage } from "./client";
import type { Row } from "./protocol";
import { type QueuedChange, rowKey, type ScopeState } from "./state";

/** Version of the structure of the database. */
const VERSION = 1;

/** Key of the account in its store. */
const ACCOUNT_KEY = "account";

/** Key of the time of the last successful exchange in the same store. */
const SYNCED_AT_KEY = "syncedAt";

/** Names of the stores. */
const STORES = ["meta", "cursors", "rows", "queue"] as const;

/** Row with the scope to which it belongs. */
type StoredRow = Row & { scope: string };

/** Waits for the result of a request. */
function read<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Waits until a transaction is saved. */
function finish(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error);
  });
}

/** Creates the stores of a new database. */
function createStores(database: IDBDatabase): void {
  database.createObjectStore("meta");
  database.createObjectStore("cursors");
  database.createObjectStore("queue", { keyPath: "id" });
  database.createObjectStore("rows", { keyPath: ["scope", "kind", "id"] });
}

/** Returns the range with all rows of a scope. */
function scopeRange(scope: string): IDBKeyRange {
  return IDBKeyRange.bound([scope], [scope, []]);
}

/**
 * Creates a storage in IndexedDB.
 *
 * - opens the database on the first use
 * - closes it when another page changes its structure
 * - writes each update in one transaction
 */
export function indexedDbStorage<Account>(name: string): Storage<Account> {
  let opened: Promise<IDBDatabase> | null = null;

  const open = () => {
    opened ??= new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(name, VERSION);
      request.onupgradeneeded = () => createStores(request.result);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const database = request.result;
        const forget = () => {
          opened = null;
        };
        database.onversionchange = () => {
          database.close();
          forget();
        };
        database.onclose = forget;
        resolve(database);
      };
    }).catch((error) => {
      opened = null;
      throw error;
    });
    return opened;
  };

  return {
    async load() {
      const transaction = (await open()).transaction(STORES);
      const cursors = transaction.objectStore("cursors");
      const meta = transaction.objectStore("meta");
      const [account, syncedAt, ids, values, rows, queue] = await Promise.all([
        read<Account | undefined>(meta.get(ACCOUNT_KEY)),
        read<number | undefined>(meta.get(SYNCED_AT_KEY)),
        read(cursors.getAllKeys()),
        read<number[]>(cursors.getAll()),
        read<StoredRow[]>(transaction.objectStore("rows").getAll()),
        read<QueuedChange[]>(transaction.objectStore("queue").getAll()),
      ]);
      const scopes = new Map<
        string,
        { cursor?: number; rows: Map<string, Row> }
      >(
        ids.map((id, index) => [
          String(id),
          { cursor: values[index], rows: new Map() },
        ]),
      );
      for (const { scope, ...row } of rows) {
        const state = scopes.get(scope) ?? { rows: new Map() };
        state.rows.set(rowKey(row.kind, row.id), row);
        scopes.set(scope, state);
      }
      return {
        account: account ?? null,
        syncedAt: syncedAt ?? null,
        scopes: scopes satisfies ReadonlyMap<string, ScopeState>,
        queue: queue.sort((a, b) => a.createdAt - b.createdAt),
      };
    },

    async write(batch, state) {
      const transaction = (await open()).transaction(STORES, "readwrite");
      const saved = finish(transaction);
      const meta = transaction.objectStore("meta");
      const cursors = transaction.objectStore("cursors");
      const rows = transaction.objectStore("rows");
      const queue = transaction.objectStore("queue");

      if (batch.account) {
        meta.put(batch.account, ACCOUNT_KEY);
      }
      if (batch.syncedAt) {
        meta.put(batch.syncedAt, SYNCED_AT_KEY);
      }
      for (const scope of [
        ...(batch.dropped ?? []),
        ...(batch.cleared ?? []),
      ]) {
        cursors.delete(scope);
        rows.delete(scopeRange(scope));
      }
      for (const { scope, rows: changed } of batch.rows ?? []) {
        for (const { kind, id } of changed) {
          const row = state.scopes.get(scope)?.rows.get(rowKey(kind, id));
          if (row) {
            rows.put({ ...row, scope });
          } else {
            rows.delete([scope, kind, id]);
          }
        }
      }
      for (const [scope, cursor] of Object.entries(batch.cursors ?? {})) {
        cursors.put(cursor, scope);
      }
      for (const id of batch.dequeued ?? []) {
        queue.delete(id);
      }
      for (const change of batch.queued ?? []) {
        queue.put(change);
      }
      for (const id of batch.sent ?? []) {
        const request: IDBRequest<QueuedChange | undefined> = queue.get(id);
        request.onsuccess = () => {
          if (request.result) {
            queue.put({ ...request.result, isSent: true });
          }
        };
      }
      if (batch.dropped?.length) {
        const dropped = new Set(batch.dropped);
        const request = queue.openCursor();
        request.onsuccess = () => {
          const cursor = request.result;
          if (cursor) {
            if (dropped.has((cursor.value as QueuedChange).scope)) {
              cursor.delete();
            }
            cursor.continue();
          }
        };
      }
      await saved;
    },

    async erase() {
      const transaction = (await open()).transaction(STORES, "readwrite");
      for (const store of STORES) {
        transaction.objectStore(store).clear();
      }
      await finish(transaction);
    },
  };
}
