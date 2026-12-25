import { useState } from "react";
import { useApp } from "@/components/AppContext";
import { ConfirmButton } from "@/components/ConfirmButton";
import { forgetTeam } from "@/lib/device-preferences";
import { errorText } from "@/lib/error-text";
import { LOCALES } from "@/lib/locales";
import { DESKTOP_PATHS } from "@/lib/paths";
import { isDesktop } from "@/lib/platform";
import type { ActionState } from "@/lib/team-actions";
import { useWorkspace } from "@/lib/use-workspace";
import { endSession } from "@/lib/workspace";

/**
 * Button that signs the user out.
 *
 * - asks the user if some changes have not been sent
 * - ends the session and erases the data on the device
 * - opens the home page, or the small window of the Mac app
 */
export function SignOut({ className }: { className: string }) {
  const { locale, texts } = useApp();
  const { queue } = useWorkspace();
  const [error, setError] = useState<string>();

  const signOut = async (): Promise<ActionState> => {
    const code = await endSession();
    if (code) {
      return { error: errorText(texts, code) };
    }
    forgetTeam();
    window.location.assign(
      isDesktop() ? DESKTOP_PATHS.signOut : LOCALES[locale],
    );
    return {};
  };

  if (queue.length > 0) {
    return (
      <ConfirmButton
        action={signOut}
        title={texts.signOut}
        text={texts.signOutUnsent}
        confirmLabel={texts.signOut}
        cancelLabel={texts.cancel}
        className={className}
      >
        {texts.signOut}
      </ConfirmButton>
    );
  }
  return (
    <>
      <button
        type="button"
        onClick={async () => setError((await signOut()).error)}
        className={className}
      >
        {texts.signOut}
      </button>
      {error && (
        <p role="alert" className="px-3 pb-1 text-xs text-danger">
          {error}
        </p>
      )}
    </>
  );
}
