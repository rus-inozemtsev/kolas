import type { WorkspaceTexts } from "@/lib/messages";
import { DESKTOP_PATHS } from "@/lib/paths";
import { isDesktop } from "@/lib/platform";
import { UI_PRIMARY } from "@/lib/ui";

/** Properties of the screen. */
interface ConnectionScreenProps {
  texts: WorkspaceTexts;
  isSignedOut: boolean;
  onRetry: () => void;
}

/** Screen for a device that has no data and cannot receive it. */
export function ConnectionScreen({
  texts,
  isSignedOut,
  onRetry,
}: ConnectionScreenProps) {
  const signIn = () =>
    isDesktop()
      ? window.location.assign(DESKTOP_PATHS.signIn)
      : window.location.reload();
  return (
    <main className="mx-auto flex min-h-(--app-height) max-w-md flex-col items-start justify-center gap-6 px-6 text-sm">
      <h1 className="text-3xl">
        {isSignedOut ? texts.signInToSync : texts.noConnection}
      </h1>
      {!isSignedOut && <p className="text-muted">{texts.noConnectionText}</p>}
      <button
        type="button"
        onClick={isSignedOut ? signIn : onRetry}
        className={UI_PRIMARY}
      >
        {isSignedOut ? texts.signIn : texts.retry}
      </button>
    </main>
  );
}
