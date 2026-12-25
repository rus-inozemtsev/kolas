/**
 * @see https://react.dev/reference/react-compiler/directives/use-no-memo
 * @see https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-disabled
 */
import { useApp } from "@/components/AppContext";
import { SignOut } from "@/components/SignOut";
import type { WorkspaceTexts } from "@/lib/messages";
import { siteUrl } from "@/lib/platform";
import { signIn } from "@/lib/sign-in";
import { formatMoment } from "@/lib/text";
import { useWorkspace } from "@/lib/use-workspace";
import { type LocalSnapshot, workspace } from "@/lib/workspace";

/** Name of the text of each state of the exchange. */
const STATUS_TEXTS = {
  synced: "synced",
  syncing: "syncing",
  offline: "noConnection",
  failed: "syncFailed",
  signedOut: "syncFailed",
} as const satisfies Record<LocalSnapshot["status"], keyof WorkspaceTexts>;

/** Name of the text with the reason of each failure. */
const REASON_TEXTS = {
  offline: "offline",
  failed: "serverFailed",
  signedOut: "signInToSync",
} as const satisfies Partial<
  Record<LocalSnapshot["status"], keyof WorkspaceTexts>
>;

/** Section of the settings that shows with what the tasks are synchronized. It is absent until the page has read the data on the device. */
export function SyncDetails() {
  "use no memo";
  const { locale, texts } = useApp();
  const { account, isLoaded, status, syncedAt } = useWorkspace();
  if (!isLoaded || !account) {
    return null;
  }
  const name = account.name?.trim();
  const isSignedOut = status === "signedOut";
  const isFailed = status in REASON_TEXTS;
  const rows = [
    [texts.account, name || account.email, name && account.email],
    [texts.server, new URL(siteUrl("/")).host],
    [
      texts.lastSync,
      syncedAt === null ? texts.notYet : formatMoment(syncedAt, locale),
    ],
  ];
  return (
    <section>
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h3>{texts.sync}</h3>
        <p role="status" className="text-muted">
          {texts[STATUS_TEXTS[status]]}
        </p>
      </div>
      <dl className="flex flex-col gap-2">
        {rows.map(([label, value, note]) => (
          <div
            key={label}
            className="flex flex-col gap-x-4 sm:flex-row sm:justify-between"
          >
            <dt className="shrink-0 text-muted">{label}</dt>
            <dd className="min-w-0 wrap-anywhere sm:text-right">
              {value}
              {note && <span className="block text-muted">{note}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {isFailed && (
        <p role="alert" className="ui-error">
          {texts[REASON_TEXTS[status as keyof typeof REASON_TEXTS]]}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {isSignedOut ? (
          <button
            type="button"
            onClick={signIn}
            className="ui-button ui-button-primary"
          >
            {texts.signIn}
          </button>
        ) : (
          <button
            type="button"
            aria-disabled={status === "syncing"}
            onClick={() => {
              if (status !== "syncing") {
                void workspace().exchange();
              }
            }}
            className="ui-button ui-button-secondary"
          >
            {isFailed ? texts.retry : texts.syncNow}
          </button>
        )}
        <SignOut className="ui-button ui-button-quiet" />
      </div>
    </section>
  );
}
