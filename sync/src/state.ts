import {
  type Change,
  type ExchangeAnswer,
  type Fields,
  MAX_CHANGES,
  NOT_FOUND,
  type Row,
} from "./protocol";

/** Change in the queue of a device. */
export interface QueuedChange extends Change {
  /** Time before which the change is not sent, so that the user can cancel it, in milliseconds. */
  holdUntil?: number;
  /** Tells whether the change was sent at least once, so that the server may have applied it. */
  isSent?: boolean;
}

/** Copy of the records of a scope. */
export interface ScopeState {
  /** Last known revision, or undefined until the first exchange has delivered the whole scope. */
  cursor?: number;
  /** Rows of the server by their keys, without the deleted ones. */
  rows: ReadonlyMap<string, Row>;
}

/** Data of one account on a device. */
export interface State<Account> {
  account: Account | null;
  scopes: ReadonlyMap<string, ScopeState>;
  /** Changes in the order in which the user made them. */
  queue: readonly QueuedChange[];
  /** Time of the last successful exchange in milliseconds, or null before the first one. */
  syncedAt: number | null;
}

/** Update of the data. The same update applied twice gives the same result. */
export interface Batch<Account> {
  account?: Account;
  /** Scopes that lose all rows before the new ones are added. */
  cleared?: string[];
  /** Scopes that disappear from the device with their changes. */
  dropped?: string[];
  rows?: { scope: string; rows: Row[] }[];
  cursors?: Record<string, number>;
  queued?: QueuedChange[];
  /** Identifiers of the changes that were sent. A change that is not in the queue stays out of it. */
  sent?: string[];
  /** Identifiers of the changes that leave the queue. */
  dequeued?: string[];
  syncedAt?: number;
}

/** Record with the changes of the user. */
export type RecordOf<T> = T & { id: string };

/** Returns the data of a device without an account. */
export function emptyState<Account>(): State<Account> {
  return { account: null, scopes: new Map(), queue: [], syncedAt: null };
}

/** Returns the key of a record inside its scope. */
export function rowKey(kind: string, id: string): string {
  return `${kind}/${id}`;
}

/**
 * Adds rows to a scope.
 *
 * - skips a row that is older than the known one
 * - skips an unknown row that the cursor has already passed, because the record is deleted
 * - adds a row, or removes the record if it is deleted
 */
function mergeRows(scope: ScopeState | undefined, added: Row[]) {
  const rows = new Map(scope?.rows);
  const cursor = scope?.cursor ?? -1;
  for (const row of added) {
    const key = rowKey(row.kind, row.id);
    if ((rows.get(key)?.revision ?? cursor + 1) > row.revision) {
      continue;
    }
    if (row.fields) {
      rows.set(key, row);
    } else {
      rows.delete(key);
    }
  }
  return rows;
}

/**
 * Applies an update to the data.
 *
 * - removes the dropped scopes with their changes and clears the replaced ones
 * - merges the rows and moves the cursors
 * - removes the finished changes from the queue
 * - adds the new changes to the queue and marks the sent ones
 * - returns new data and leaves the previous data unchanged
 */
export function applyBatch<Account>(
  state: State<Account>,
  batch: Batch<Account>,
): State<Account> {
  const scopes = new Map(state.scopes);
  for (const id of batch.dropped ?? []) {
    scopes.delete(id);
  }
  for (const id of batch.cleared ?? []) {
    scopes.set(id, { rows: new Map() });
  }
  for (const { scope, rows } of batch.rows ?? []) {
    const known = scopes.get(scope);
    scopes.set(scope, { ...known, rows: mergeRows(known, rows) });
  }
  for (const [id, cursor] of Object.entries(batch.cursors ?? {})) {
    scopes.set(id, { rows: scopes.get(id)?.rows ?? new Map(), cursor });
  }

  const removed = new Set(batch.dequeued);
  const dropped = new Set(batch.dropped);
  const sent = new Set(batch.sent);
  const added = batch.queued ?? [];
  const known = new Set(added.map(({ id }) => id));
  const kept = state.queue.filter(
    ({ id, scope }) =>
      !removed.has(id) && !dropped.has(scope) && !known.has(id),
  );
  const isQueueSame =
    kept.length === state.queue.length && added.length === 0 && sent.size === 0;
  return {
    account: batch.account ?? state.account,
    syncedAt: batch.syncedAt ?? state.syncedAt,
    scopes,
    queue: isQueueSame
      ? state.queue
      : [...kept, ...added].map((change) =>
          sent.has(change.id) ? { ...change, isSent: true } : change,
        ),
  };
}

/** Tells whether two changes belong to the same record. */
export function isSameRecord(
  a: Pick<Change, "scope" | "kind" | "record">,
  b: Pick<Change, "scope" | "kind" | "record">,
): boolean {
  return a.scope === b.scope && a.kind === b.kind && a.record === b.record;
}

/** Returns the keys of the records whose deletion an answer reports. */
function listDeleted(answer: ExchangeAnswer): Set<string> {
  return new Set(
    answer.scopes.flatMap(({ id, rows }) =>
      rows.flatMap((row) =>
        row.fields ? [] : `${id}/${rowKey(row.kind, row.id)}`,
      ),
    ),
  );
}

/**
 * Creates the change that restores a record.
 *
 * - takes the row of the server and the changes of the record on this device
 * - returns null if the device has neither the row nor the creation
 */
function createRestoration(
  row: Row | undefined,
  changes: readonly QueuedChange[],
): QueuedChange | null {
  const edits = changes.filter(({ type }) => type !== "delete");
  if (!row?.fields && edits.every(({ type }) => type === "update")) {
    return null;
  }
  const [{ scope, kind, record, createdAt }] = changes;
  return {
    id: crypto.randomUUID(),
    type: "restore",
    scope,
    kind,
    record,
    fields: Object.assign(
      {},
      row?.fields,
      ...edits.map(({ fields }) => fields),
    ),
    createdAt: createdAt - 1,
  };
}

/**
 * Returns the changes that bring back a record deleted on another device.
 *
 * - returns nothing if this device has deleted the record too or its restoration is rejected
 * - puts a restoration before the changes that the server has not accepted
 * - keeps a deletion that the user can still cancel
 */
function restoreRecord(
  row: Row | undefined,
  changes: readonly QueuedChange[],
  sent: ReadonlySet<string>,
  errors: ReadonlyMap<string, string>,
): QueuedChange[] {
  const isRefused = changes.some(
    ({ id, type }) => type === "restore" && errors.has(id),
  );
  const isDeletedHere = changes.some(
    ({ id, type, holdUntil }) =>
      type === "delete" && (sent.has(id) || holdUntil === undefined),
  );
  const waiting = changes.filter(
    ({ id, type }) =>
      type !== "restore" && (!sent.has(id) || errors.get(id) === NOT_FOUND),
  );
  if (
    isRefused ||
    isDeletedHere ||
    waiting.every(({ type }) => type === "delete")
  ) {
    return [];
  }
  const isValid = ({ id }: QueuedChange) =>
    (errors.get(id) ?? NOT_FOUND) === NOT_FOUND;
  const restoration = createRestoration(row, changes.filter(isValid));
  if (!restoration) {
    return [];
  }
  return [
    restoration,
    ...waiting.map((change) => ({
      ...change,
      after: [...(change.after ?? []), restoration.id].slice(-MAX_CHANGES),
    })),
  ];
}

/**
 * Returns the changes that bring back the records deleted on another device.
 *
 * - finds the records with a change that the server did not find or with a reported deletion
 * - restores each of them once
 */
function restoreChanges(
  { scopes, queue }: Pick<State<unknown>, "scopes" | "queue">,
  sent: readonly Change[],
  answer: ExchangeAnswer,
): QueuedChange[] {
  const sentIds = new Set(sent.map(({ id }) => id));
  const errors = new Map(answer.rejected.map(({ id, error }) => [id, error]));
  const deleted = listDeleted(answer);
  const records = Map.groupBy(
    queue,
    ({ scope, kind, record }) => `${scope}/${rowKey(kind, record)}`,
  );
  return [...records].flatMap(([key, changes]) => {
    const isLost =
      deleted.has(key) ||
      changes.some(({ id }) => errors.get(id) === NOT_FOUND);
    const [{ scope, kind, record }] = changes;
    const row = scopes.get(scope)?.rows.get(rowKey(kind, record));
    return isLost ? restoreRecord(row, changes, sentIds, errors) : [];
  });
}

/**
 * Turns an answer of the server into an update.
 *
 * - removes the sent changes from the queue
 * - returns the changes of the records deleted on another device to the queue with their restorations
 * - drops the scopes that are not in the answer
 * - moves the cursor of each scope to the revision of the answer
 */
export function describeAnswer<Account>(
  state: State<Account>,
  sent: readonly Change[],
  answer: ExchangeAnswer,
): Batch<Account> {
  const available = new Set(answer.scopes.map(({ id }) => id));
  const known = new Set([
    ...state.scopes.keys(),
    ...state.queue.map(({ scope }) => scope),
  ]);
  return {
    dequeued: sent.map(({ id }) => id),
    queued: restoreChanges(state, sent, answer),
    dropped: [...known].filter((id) => !available.has(id)),
    cleared: answer.scopes.filter(({ isReset }) => isReset).map(({ id }) => id),
    rows: answer.scopes.map(({ id, rows }) => ({ scope: id, rows })),
    cursors: Object.fromEntries(
      answer.scopes.map(({ id, revision }) => [id, revision]),
    ),
  };
}

/**
 * Returns the records of one kind with the changes of the user.
 *
 * - takes the rows of the server
 * - applies the changes from the queue in their order
 */
export function readRecords(
  { scopes, queue }: Pick<State<unknown>, "scopes" | "queue">,
  scope: string,
  kind: string,
): RecordOf<Fields>[] {
  const records = new Map<string, RecordOf<Fields>>();
  for (const row of scopes.get(scope)?.rows.values() ?? []) {
    if (row.kind === kind && row.fields) {
      records.set(row.id, { ...row.fields, id: row.id });
    }
  }
  for (const change of queue) {
    if (change.scope !== scope || change.kind !== kind) {
      continue;
    }
    const { record: id, type, fields } = change;
    const known = records.get(id);
    if (type === "delete") {
      records.delete(id);
    } else if (known || type !== "update") {
      records.set(id, { ...known, ...fields, id });
    }
  }
  return [...records.values()];
}
