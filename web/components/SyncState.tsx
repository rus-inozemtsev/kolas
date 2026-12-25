/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { CloudAlert, CloudOff } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { signIn } from "@/lib/sign-in";
import { useWorkspace } from "@/lib/use-workspace";
import { workspace } from "@/lib/workspace";

/** Styles of the caption. The icon stays on a narrow panel. */
const STYLES =
  "inline-flex h-8 items-center gap-1.5 text-xs whitespace-nowrap text-muted pointer-coarse:h-touch";

/** Styles of the caption that is a button. */
const BUTTON = `rounded-control outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-foreground/30 ${STYLES}`;

/** Caption about a problem with the exchange. It is absent while the exchange works. */
export function SyncState() {
  const { texts } = useApp();
  const { status } = useWorkspace();
  if (status === "synced" || status === "syncing") {
    return null;
  }
  if (status === "offline") {
    return (
      <span
        role="status"
        data-hint=""
        aria-label={texts.noConnection}
        className={STYLES}
      >
        <CloudOff aria-hidden className="size-4" />
        <span data-caption className="@max-xl:sr-only">
          {texts.noConnection}
        </span>
      </span>
    );
  }
  const isSignedOut = status === "signedOut";
  const label = isSignedOut ? texts.signInToSync : texts.syncFailed;
  return (
    <button
      type="button"
      data-hint=""
      aria-label={label}
      onClick={isSignedOut ? signIn : () => void workspace().exchange()}
      className={BUTTON}
    >
      <CloudAlert aria-hidden className="size-4" />
      <span data-caption className="@max-xl:sr-only">
        {label}
      </span>
    </button>
  );
}
