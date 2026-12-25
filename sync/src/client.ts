import {
  type Change,
  type ExchangeAnswer,
  type ExchangeRequest,
  type Fields,
  MAX_CHANGES,
  NOT_FOUND,
  type Rejection,
  type Row,
} from "./protocol";
import {
  applyBatch,
  type Batch,
  describeAnswer,
  emptyState,
  isSameRecord,
  rowKey,
  type QueuedChange,
  type State,
} from "./state";

/** Place on a device that keeps the data between the launches. */
export interface Storage<Account> {
  /** Reads all the data. */
  load(): Promise<State<Account>>;
  /** Saves an update. The second argument is the data after it. */
  write(batch: Batch<Account>, state: State<Account>): Promise<void>;
  /** Removes all the data. */
  erase(): Promise<void>;
}

/** Reason why an exchange did not happen. */
export type ExchangeFailure =
  "offline" | "failed" | "signedOut" | "accountChanged";

/** Error of an exchange. */
export class ExchangeError extends Error {
  /** Reason of the error. */
  readonly reason: ExchangeFailure;

  constructor(reason: ExchangeFailure) {
    super(reason);
    this.reason = reason;
  }
}

/** Function that sends a request to the server. A final request has to finish after the page closes. */
export type Transport = (
  request: ExchangeRequest,
  options: { isFinal: boolean },
) => Promise<ExchangeAnswer>;

/** State of the exchange with the server. */
export type SyncStatus =
  "synced" | "syncing" | "offline" | "failed" | "signedOut";

/** Everything that the client tells its listeners. The object changes with every change of the data. */
export interface Snapshot<Account> extends State<Account> {
  /** Tells whether the data has been read from the storage. */
  isLoaded: boolean;
  status: SyncStatus;
}

/** Settings of the client. */
export interface ClientOptions<Account> {
  storage: Storage<Account>;
  transport: Transport;
  /** Called with the changes that the server did not accept. */
  onReject?: (rejected: Rejection[], changes: readonly Change[]) => void;
  /** Called with every update that this client made, so that other clients can apply it. */
  onBatch?: (batch: Batch<Account>) => void;
  /** Called before the data of the previous account is erased. */
  onErase?: () => void;
  /** Runs an exchange so that other clients of the same storage wait for it. */
  lock?: <T>(run: () => Promise<T>) => Promise<T>;
}

/** Pause after a change before an exchange, in milliseconds. */
const DELAY = 800;

/** Shortest and longest pauses before a failed exchange is repeated, in milliseconds. */
const MIN_RETRY = 5_000;
const MAX_RETRY = 5 * 60_000;

/** Copy of the data of one account that exchanges its changes with the server. */
export type SyncClient<Account extends { id: string }> = ReturnType<
  typeof createSyncClient<Account>
>;

/**
 * Creates a client.
 *
 * - keeps the data in memory and saves every update to the storage
 * - puts the changes of the user into a queue and shows them at once
 * - sends the queue and receives the news in one exchange
 */
export function createSyncClient<Account extends { id: string }>({
  storage,
  transport,
  onReject,
  onBatch,
  onErase,
  lock = (run) => run(),
}: ClientOptions<Account>) {
  let snapshot: Snapshot<Account> = {
    ...emptyState<Account>(),
    isLoaded: false,
    status: "syncing",
  };
  const listeners = new Set<() => void>();
  /** Changes that this client put on hold. */
  const heldHere = new Set<string>();
  let loading: Promise<void> | null = null;
  let writing: Promise<void> = Promise.resolve();
  let running: Promise<void> | null = null;
  let repeated: Promise<void> | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let retry = MIN_RETRY;
  /** Number of the erasures. An exchange that started before the last one ignores its answer. */
  let generation = 0;

  const publish = (next: Partial<Snapshot<Account>>) => {
    snapshot = { ...snapshot, ...next };
    for (const listener of listeners) {
      listener();
    }
  };

  const setStatus = (status: SyncStatus) => {
    if (snapshot.status !== status) {
      publish({ status });
    }
  };

  /** Applies an update, saves it and passes it to the other clients. */
  const commit = (batch: Batch<Account>) => {
    const next = applyBatch<Account>(snapshot, batch);
    publish(next);
    writing = writing
      .then(() => storage.write(batch, next))
      .catch((error) => console.error("Failed to save the data:", error));
    onBatch?.(batch);
  };

  const unschedule = () => {
    clearTimeout(timer);
    timer = undefined;
  };

  const schedule = (delay: number) => {
    unschedule();
    timer = setTimeout(() => void exchange(), delay);
  };

  /** Returns the changes for one request: the ones that are not on hold and the held ones that meet a condition. */
  const selectChanges = (isReleased: (id: string) => boolean) =>
    snapshot.queue
      .filter(
        ({ id, holdUntil = 0 }) => holdUntil <= Date.now() || isReleased(id),
      )
      .slice(0, MAX_CHANGES);

  /** Returns the changes that may be sent now. */
  const readyChanges = () => selectChanges(() => false);

  const buildRequest = (
    account: string,
    queue: readonly QueuedChange[],
  ): ExchangeRequest => ({
    account,
    changes: queue.map(({ holdUntil: _, isSent: __, ...change }) => change),
    cursors: Object.fromEntries(
      [...snapshot.scopes].flatMap(([id, { cursor }]) =>
        cursor === undefined ? [] : [[id, cursor]],
      ),
    ),
  });

  /** Marks changes as sent, so that the next changes of their records do not join them. */
  const markSent = (changes: readonly QueuedChange[]) => {
    const sent = changes.flatMap(({ id, isSent }) => (isSent ? [] : [id]));
    if (sent.length > 0) {
      commit({ sent });
    }
  };

  /** Removes the data of the account from memory and from the storage. */
  const erase = async () => {
    generation += 1;
    unschedule();
    onErase?.();
    publish({ ...emptyState<Account>(), status: "syncing" });
    writing = writing.then(() => storage.erase());
    await writing;
  };

  /**
   * Sends the queue and receives the news until both sides have the same data.
   *
   * - sends the changes that are not on hold after their marks are saved
   * - applies the answer together with the removal of the sent changes
   * - repeats while the queue has changes or the server has more news
   */
  const exchangeAll = async () => {
    const started = generation;
    let hasMore = true;
    while (hasMore && snapshot.account && started === generation) {
      const sent = readyChanges();
      markSent(sent);
      await writing;
      if (started !== generation || !snapshot.account) {
        return;
      }
      const answer = await transport(buildRequest(snapshot.account.id, sent), {
        isFinal: false,
      });
      if (started !== generation) {
        return;
      }
      const news = describeAnswer(snapshot, sent, answer);
      const returned = new Set(news.queued?.map(({ id }) => id));
      const deletions = snapshot.queue.filter(({ type }) => type === "delete");
      const isExpected = ({ id, error }: Rejection) => {
        const change = sent.find((item) => item.id === id);
        return (
          error === NOT_FOUND &&
          deletions.some((item) => change && isSameRecord(item, change))
        );
      };
      const rejected = answer.rejected.filter(
        (item) => !returned.has(item.id) && !isExpected(item),
      );
      commit(news);
      if (rejected.length > 0) {
        onReject?.(rejected, sent);
      }
      hasMore =
        answer.scopes.some((scope) => scope.hasMore) ||
        readyChanges().length > 0;
    }
  };

  /**
   * Plans the next exchange if nothing has planned it yet.
   *
   * - repeats a failed exchange after a growing pause
   * - otherwise waits for the end of the earliest hold
   */
  const planNext = () => {
    if (timer !== undefined) {
      return;
    }
    const held = snapshot.queue.flatMap(({ holdUntil }) => holdUntil ?? []);
    if (snapshot.status === "offline" || snapshot.status === "failed") {
      schedule(retry);
      retry = Math.min(retry * 2, MAX_RETRY);
    } else if (snapshot.status === "synced" && held.length > 0) {
      schedule(Math.max(Math.min(...held) - Date.now(), 0));
    }
  };

  const run = async () => {
    const started = generation;
    try {
      setStatus("syncing");
      await lock(exchangeAll);
      if (started === generation) {
        retry = MIN_RETRY;
        commit({ syncedAt: Date.now() });
        setStatus("synced");
      }
    } catch (error) {
      if (started !== generation) {
        return;
      }
      const reason = error instanceof ExchangeError ? error.reason : "failed";
      if (reason === "accountChanged") {
        await erase();
      } else {
        if (reason === "failed") {
          console.error("Failed to exchange the data:", error);
        }
        setStatus(reason);
      }
    }
  };

  /** Starts an exchange and waits for its end. If one is in progress, the next one starts after it. */
  const exchange = (): Promise<void> => {
    unschedule();
    if (!snapshot.isLoaded || !snapshot.account) {
      return Promise.resolve();
    }
    if (running) {
      repeated ??= running.then(() => {
        repeated = null;
        return exchange();
      });
      return repeated;
    }
    running = run().finally(() => {
      running = null;
      planNext();
    });
    return running;
  };

  /**
   * Puts a change into the queue.
   *
   * - joins an update with the last change of the same record if it has not been sent
   * - gives the joined change a new identifier
   * - remembers what the device knew about the record before the change
   * - plans an exchange after a pause
   */
  const add = (
    change: Omit<Change, "id" | "createdAt">,
    holdFor?: number,
  ): string => {
    const id = crypto.randomUUID();
    const earlier = snapshot.queue.filter((item) => isSameRecord(item, change));
    const last = earlier.at(-1);
    const joined =
      change.type === "update" &&
      (last?.type === "create" || last?.type === "update") &&
      !last.isSent
        ? last
        : undefined;
    const scope = snapshot.scopes.get(change.scope);
    const row = scope?.rows.get(rowKey(change.kind, change.record));
    const { base, after } = joined ?? {
      base: Math.max(scope?.cursor ?? 0, row?.revision ?? 0),
      after: earlier.slice(-MAX_CHANGES).map((item) => item.id),
    };
    const previous = snapshot.queue.at(-1)?.createdAt ?? 0;
    const createdAt = Math.max(Date.now(), previous + 1);
    commit({
      dequeued: joined && [joined.id],
      queued: [
        {
          ...change,
          id,
          createdAt: joined?.createdAt ?? createdAt,
          type: joined?.type ?? change.type,
          fields: { ...joined?.fields, ...change.fields },
          base,
          after,
          ...(holdFor && { holdUntil: createdAt + holdFor }),
        },
      ],
    });
    if (holdFor) {
      heldHere.add(id);
    }
    schedule(DELAY);
    return id;
  };

  return {
    /** Adds a listener of the data and returns a function that removes it. */
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    /** Returns the current data. */
    getSnapshot: () => snapshot,

    /** Reads the data from the storage. The changes that the user made before that stay. */
    load(): Promise<void> {
      loading ??= (async () => {
        const stored = await storage.load().catch((error) => {
          console.error("Failed to read the data:", error);
          return emptyState<Account>();
        });
        const early = snapshot;
        const isSame =
          !early.account ||
          !stored.account ||
          early.account.id === stored.account.id;
        if (!isSame) {
          onErase?.();
          await storage.erase();
        }
        const base = isSame ? stored : emptyState<Account>();
        const batch: Batch<Account> = {
          account: early.account ?? undefined,
          rows: [...early.scopes].map(([scope, { rows }]) => ({
            scope,
            rows: [...rows.values()],
          })),
          queued: [...early.queue],
        };
        publish({ ...applyBatch(base, batch), isLoaded: true });
        if (early.account) {
          const { account, queued } = batch;
          await storage.write({ account, queued }, snapshot);
        }
      })();
      return loading;
    },

    /** Reads the updates that other clients have written to the same storage. */
    async reload(): Promise<void> {
      if (!loading) {
        return;
      }
      const started = generation;
      await loading;
      await writing;
      const before = snapshot;
      const stored = await storage.load();
      if (started === generation && before === snapshot && stored.account) {
        publish(stored);
      }
    },

    /** Applies an update that another client has already saved, and plans an exchange for its changes on hold. */
    receive(batch: Batch<Account>): void {
      publish(applyBatch<Account>(snapshot, batch));
      planNext();
    },

    /** Forgets the data that another client has erased. */
    forget(): void {
      generation += 1;
      publish(emptyState<Account>());
    },

    /**
     * Sets the signed-in user.
     *
     * - erases the data of another user
     * - saves the account
     */
    async setAccount(account: Account): Promise<void> {
      if (snapshot.account && snapshot.account.id !== account.id) {
        await erase();
      }
      if (snapshot.isLoaded) {
        commit({ account });
      } else {
        publish({ account });
      }
    },

    /** Shows rows that came outside of an exchange, without saving them. */
    seed(rows: { scope: string; rows: Row[] }[]): void {
      publish(applyBatch<Account>(snapshot, { rows }));
    },

    /** Creates a record. */
    create(scope: string, kind: string, record: string, fields: Fields) {
      return add({ type: "create", scope, kind, record, fields });
    },

    /** Changes some fields of a record. */
    update(scope: string, kind: string, record: string, fields: Fields) {
      return add({ type: "update", scope, kind, record, fields });
    },

    /** Deletes a record. The change can be cancelled during the given time in milliseconds. */
    remove(scope: string, kind: string, record: string, holdFor = 0) {
      const change = { scope, kind, record, fields: {} };
      return add({ type: "delete", ...change }, holdFor);
    },

    /** Cancels a change that has not been sent. */
    cancel(id: string): void {
      const change = snapshot.queue.find((item) => item.id === id);
      if (change && !change.isSent) {
        commit({ dequeued: [id] });
      }
    },

    exchange,

    /**
     * Sends the queue when the page closes, without waiting for the answer.
     *
     * - leaves out the changes that another client holds
     * - repeats the changes of the interrupted exchange
     * - keeps everything in the queue, because the server recognizes a repeated change
     */
    flush(): void {
      const queue = selectChanges((id) => heldHere.has(id));
      if (snapshot.account && queue.length > 0) {
        const { id } = snapshot.account;
        markSent(queue);
        transport(buildRequest(id, queue), { isFinal: true }).catch(
          () => undefined,
        );
      }
    },

    /** Waits until all updates are in the storage. */
    settle: () => writing,

    erase,
  };
}
