/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
 * @see https://react.dev/reference/react/useEffectEvent
 */
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import { forgetTeam } from "@/lib/device-preferences";
import { errorText } from "@/lib/error-text";
import { chordOf } from "@/lib/keys";
import { LOCALES } from "@/lib/locales";
import { DESKTOP_PATHS } from "@/lib/paths";
import { isDesktop } from "@/lib/platform";
import { useWorkspace } from "@/lib/use-workspace";
import { endSession } from "@/lib/workspace";

/** Event of the window with which a button starts the sign-out. */
const SIGN_OUT_EVENT = "kolas:sign-out";

/** Keys that start the sign-out in the Mac app. */
const SIGN_OUT_KEYS = "⌘⇧KeyL";

/** Starts the sign-out. */
export function requestSignOut(): void {
  window.dispatchEvent(new Event(SIGN_OUT_EVENT));
}

/**
 * Window of the sign-out, which starts with a button or with the keys of the Mac app.
 *
 * - asks the user if some changes have not been sent
 * - ends the session and erases the data on the device
 * - opens the home page, or the small window of the Mac app
 * - shows the error if the session has not ended
 */
export function SignOutDialog() {
  const { locale, texts } = useApp();
  const { queue } = useWorkspace();
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  const signOut = async () => {
    setIsPending(true);
    const code = await endSession();
    if (code) {
      setIsPending(false);
      setError(errorText(texts, code));
      if (!dialog.current?.open) {
        dialog.current?.showModal();
      }
      return;
    }
    forgetTeam();
    window.location.assign(
      isDesktop() ? DESKTOP_PATHS.signOut : LOCALES[locale],
    );
  };

  const start = useEffectEvent(() => {
    if (isPending || dialog.current?.open) {
      return;
    }
    setError("");
    if (queue.length > 0) {
      dialog.current?.showModal();
    } else {
      void signOut();
    }
  });

  const handleKeys = useEffectEvent((event: KeyboardEvent) => {
    if (isDesktop() && !event.repeat && chordOf(event) === SIGN_OUT_KEYS) {
      event.preventDefault();
      start();
    }
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    window.addEventListener(SIGN_OUT_EVENT, () => start(), { signal });
    document.addEventListener("keydown", (event) => handleKeys(event), {
      signal,
    });
    return () => controller.abort();
  }, []);

  return (
    <dialog ref={dialog} aria-label={texts.signOut} className="ui-dialog">
      <h2 className="ui-dialog-title">{texts.signOut}</h2>
      {queue.length > 0 && (
        <p className="text-pretty text-muted">{texts.signOutUnsent}</p>
      )}
      {error && (
        <p role="alert" className="ui-error mt-3">
          {error}
        </p>
      )}
      <div className="ui-dialog-buttons">
        <button
          type="button"
          disabled={isPending}
          onClick={() => void signOut()}
          className="ui-button ui-button-danger"
        >
          {texts.signOut}
        </button>
        <button
          type="button"
          onClick={() => dialog.current?.close()}
          className="ui-button ui-button-secondary"
        >
          {texts.cancel}
        </button>
      </div>
    </dialog>
  );
}
