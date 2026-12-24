/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { CloudAlert, CloudOff } from "lucide-react";
import { useApp } from "@/components/AppContext";
import { DESKTOP_PATHS } from "@/lib/paths";
import { isDesktop } from "@/lib/platform";
import { useWorkspace } from "@/lib/use-workspace";
import { workspace } from "@/lib/workspace";

/** Styles of the caption. The icon stays on a narrow panel. */
const STYLES =
  "inline-flex h-8 items-center gap-1.5 text-[0.8125rem] whitespace-nowrap text-muted pointer-coarse:h-touch";

/** Styles of the caption that is a button. */
const BUTTON = `rounded-control outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-field ${STYLES}`;

/** Opens the sign-in: the website asks for it when the page opens again, the Mac app has its own window. */
function signIn(): void {
  if (isDesktop()) {
    window.location.assign(DESKTOP_PATHS.signIn);
  } else {
    window.location.reload();
  }
}

/** Caption about a problem with the exchange. It is absent while the exchange works. */
export function SyncState() {
  const { texts } = useApp();
  const { status } = useWorkspace();
  if (status === "synced" || status === "syncing") {
    return null;
  }
  if (status === "offline") {
    return (
      <span role="status" title={texts.noConnection} className={STYLES}>
        <CloudOff aria-hidden className="size-4" />
        <span className="@max-xl:sr-only">{texts.noConnection}</span>
      </span>
    );
  }
  const isSignedOut = status === "signedOut";
  const label = isSignedOut ? texts.signInToSync : texts.syncFailed;
  return (
    <button
      type="button"
      title={label}
      onClick={isSignedOut ? signIn : () => void workspace().exchange()}
      className={BUTTON}
    >
      <CloudAlert aria-hidden className="size-4" />
      <span className="@max-xl:sr-only">{label}</span>
    </button>
  );
}
