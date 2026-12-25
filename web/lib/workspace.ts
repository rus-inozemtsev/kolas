/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist
 */
import { createBrowserClient, followWindow } from "plotno-sync/browser";
import type { Snapshot, SyncClient } from "plotno-sync/client";
import { CHANGED } from "plotno-sync/protocol";
import { ApiError, load, send } from "@/lib/api";
import type { WorkspaceView } from "@/lib/board";
import { DATABASE_NAME, EXCHANGE_PATH } from "@/lib/local-data";
import { describeRows } from "@/lib/local-view";
import type { Account } from "@/lib/types";

/** Data of the working part on the device. */
export type LocalSnapshot = Snapshot<Account>;

/** Event of the window about changes that the service did not accept. */
export const REJECTION_EVENT = "kolas:rejection";

let client: SyncClient<Account> | null = null;

/** Returns the data on the device. It is created on the first use, because the server has none. */
export function workspace(): SyncClient<Account> {
  client ??= createBrowserClient<Account>({
    name: DATABASE_NAME,
    address: EXCHANGE_PATH,
    onReject: (rejected) => {
      if (rejected.some(({ error }) => error !== CHANGED)) {
        window.dispatchEvent(new Event(REJECTION_EVENT));
      }
    },
  });
  return client;
}

/** Result of the first exchange: whether the page knows the user. */
export type StartResult = "ready" | "offline" | "signedOut";

/**
 * Finds out who the user is and exchanges the data.
 *
 * - reads the data on the device
 * - takes the user from the server page, then from the device, then from the service
 * - adds the rows of the server page
 * - exchanges the data with the service
 */
export async function startWorkspace(
  view: WorkspaceView | null,
): Promise<StartResult> {
  const local = workspace();
  await local.load();
  try {
    if (view) {
      await local.setAccount(view.account);
      local.seed(describeRows(view));
    } else if (!local.getSnapshot().account) {
      await local.setAccount(await load<Account>("/api/me"));
    }
  } catch (error) {
    return error instanceof ApiError && error.code === "unauthorized"
      ? "signedOut"
      : "offline";
  }
  await navigator.storage?.persist?.().catch(() => false);
  await local.exchange();
  return "ready";
}

/** Event of the Mac app before it restarts for an update. */
export const RESTART_EVENT = "plotno-updater:before-restart";

/** Exchanges the data at the moments that matter to the user and saves it before a restart, until the returned function is called. */
export function followWorkspace(): () => void {
  const stop = followWindow(workspace());
  const save = (event: Event) =>
    (
      event as CustomEvent<{ waitUntil: (saved: Promise<void>) => void }>
    ).detail.waitUntil(workspace().settle());
  window.addEventListener(RESTART_EVENT, save);
  return () => {
    stop();
    window.removeEventListener(RESTART_EVENT, save);
  };
}

/**
 * Ends the session and erases the data on the device.
 *
 * - returns the code of the error and keeps the data if the session is not ended
 * - returns the code of the error if the data cannot be erased
 */
export async function endSession(): Promise<string | null> {
  try {
    await send("POST", "/api/sign-out");
  } catch (error) {
    const code = error instanceof ApiError ? error.code : "internal";
    if (code !== "unauthorized") {
      return code;
    }
  }
  try {
    await workspace().erase();
  } catch {
    return "internal";
  }
  return null;
}
