/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog#usage_notes
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Event/preventDefault
 * @see https://react.dev/reference/react/useEffect
 */
import { useEffect } from "react";
import { useApp } from "@/components/AppContext";
import { SyncDetails } from "@/components/SyncDetails";
import { ThemeField } from "@/components/ThemeField";
import { DESKTOP_PATHS } from "@/lib/paths";

/** Identifier of the window. */
const SETTINGS_ID = "settings";

/** Event of the window with which the menu of the Mac app opens the settings. The app opens its own ones if nothing cancels the event. */
const SETTINGS_EVENT = "kolas:settings";

/** Opens the window with the settings unless another window covers the page. */
export function openSettings(): void {
  if (!document.querySelector("dialog[open]")) {
    const dialog = document.getElementById(SETTINGS_ID) as HTMLDialogElement;
    dialog.showModal();
    dialog.focus();
  }
}

/** Window with the state of the synchronization, the colors and the way to the settings of the Mac app. */
export function SettingsDialog() {
  const { texts } = useApp();

  useEffect(() => {
    const listener = (event: Event) => {
      event.preventDefault();
      openSettings();
    };
    window.addEventListener(SETTINGS_EVENT, listener);
    return () => window.removeEventListener(SETTINGS_EVENT, listener);
  }, []);

  return (
    <dialog
      id={SETTINGS_ID}
      tabIndex={-1}
      aria-label={texts.settings}
      className="ui-dialog ui-dialog-wide outline-none"
    >
      <h2 className="ui-dialog-title">{texts.settings}</h2>
      <div className="ui-settings">
        <SyncDetails />
        <ThemeField />
        <section className="not-desktop:hidden">
          <h3>{texts.appSettings}</h3>
          <p className="text-muted">{texts.appSettingsText}</p>
          <a
            href={DESKTOP_PATHS.settings}
            className="ui-button ui-button-secondary"
          >
            {texts.open}
          </a>
        </section>
      </div>
      <form method="dialog" className="ui-dialog-buttons">
        <button type="submit" className="ui-button ui-button-primary">
          {texts.finish}
        </button>
      </form>
    </dialog>
  );
}
