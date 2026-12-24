/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API
 * @see https://developer.mozilla.org/en-US/docs/Web/API/RequestInit#keepalive
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event
 */
import {
  type ClientOptions,
  createSyncClient,
  ExchangeError,
  type SyncClient,
  type Transport,
} from "./client";
import { indexedDbStorage } from "./indexeddb";
import type { ExchangeAnswer } from "./protocol";
import type { Batch } from "./state";

/** Longest duration of an exchange, in milliseconds. */
const TIMEOUT = 30_000;

/** Largest request that the browser finishes after the page closes, in bytes. */
const MAX_FINAL_SIZE = 60_000;

/** Statuses of a proxy that cannot reach the server. */
const UNAVAILABLE = [502, 503, 504];

/** Message for the other pages of the same storage. */
type Message<Account> = { batch: Batch<Account> } | { isErased: true };

/** Tells whether the browser stopped a request because of its duration. */
function isTimeout(error: unknown): boolean {
  return error instanceof DOMException && error.name === "TimeoutError";
}

/**
 * Creates a function that exchanges the data over HTTP.
 *
 * - sends the request as JSON
 * - asks the browser to finish the last request of a page if it is small enough
 * - turns the statuses of the answer into the reasons of the failure
 */
export function httpTransport(address: string): Transport {
  return async (request, { isFinal }) => {
    const body = new TextEncoder().encode(JSON.stringify(request));
    let response: Response;
    let answer: ExchangeAnswer | null = null;
    try {
      response = await fetch(address, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
        keepalive: isFinal && body.byteLength < MAX_FINAL_SIZE,
        signal: isFinal ? undefined : AbortSignal.timeout(TIMEOUT),
      });
      if (response.ok) {
        answer = (await response.json()) as ExchangeAnswer;
      }
    } catch (error) {
      if (error instanceof TypeError || isTimeout(error)) {
        throw new ExchangeError("offline");
      }
      throw error;
    }
    if (answer) {
      return answer;
    }
    if (response.status === 401) {
      throw new ExchangeError("signedOut");
    }
    if (response.status === 409) {
      throw new ExchangeError("accountChanged");
    }
    throw new ExchangeError(
      UNAVAILABLE.includes(response.status) ? "offline" : "failed",
    );
  };
}

/** Settings of a client in a browser. */
interface BrowserOptions<Account> extends Pick<
  ClientOptions<Account>,
  "onReject"
> {
  /** Name of the database. It is also the name of the channel and of the lock. */
  name: string;
  /** Address of the exchange. */
  address: string;
}

/** Creates a client that shares its database with the other pages of the origin. */
export function createBrowserClient<Account extends { id: string }>({
  name,
  address,
  onReject,
}: BrowserOptions<Account>): SyncClient<Account> {
  const channel = new BroadcastChannel(name);
  const post = (message: Message<Account>) => channel.postMessage(message);
  const client = createSyncClient<Account>({
    storage: indexedDbStorage<Account>(name),
    transport: httpTransport(address),
    onReject,
    onBatch: (batch) => post({ batch }),
    onErase: () => post({ isErased: true }),
    lock: <T>(run: () => Promise<T>) =>
      navigator.locks
        ? (navigator.locks.request(name, run) as Promise<T>)
        : run(),
  });
  channel.onmessage = ({ data }: MessageEvent<Message<Account>>) => {
    if ("batch" in data) {
      client.receive(data.batch);
    } else {
      client.forget();
    }
  };
  return client;
}

/**
 * Exchanges the data at the moments that matter to the user.
 *
 * - starts an exchange when the connection returns or the page becomes visible
 * - reads the data again when the page becomes visible
 * - sends the queue when the page closes
 * - returns a function that stops all this
 */
export function followWindow<Account extends { id: string }>(
  client: SyncClient<Account>,
): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const exchange = () => void client.exchange();
  window.addEventListener("online", exchange, { signal });
  window.addEventListener("pagehide", () => client.flush(), { signal });
  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.visibilityState === "visible") {
        client
          .reload()
          .catch((error) => console.error("Failed to read the data:", error))
          .finally(exchange);
      }
    },
    { signal },
  );
  return () => controller.abort();
}
