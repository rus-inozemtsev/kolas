/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 */
import { useSyncExternalStore } from "react";
import {
  getInstallWay,
  promptInstall,
  subscribeToInstall,
} from "@/lib/install";

/** Identifier of the window with the steps. */
const STEPS_ID = "install-steps";

/** Properties of the menu item. */
interface InstallButtonProps {
  label: string;
  closeLabel: string;
  /** Steps of the installation in Safari on each device. */
  steps: { phone: string[]; mac: string[] };
}

/** Menu item that installs the app or shows how to do it. It is hidden if the browser cannot install apps. */
export function InstallButton({
  label,
  closeLabel,
  steps,
}: InstallButtonProps) {
  const way = useSyncExternalStore(
    subscribeToInstall,
    getInstallWay,
    () => null,
  );
  if (!way) {
    return null;
  }
  if (way === "prompt") {
    return (
      <button
        type="button"
        onClick={() => void promptInstall()}
        className="ui-menu-item"
      >
        {label}
      </button>
    );
  }
  return (
    <>
      <button type="button" popoverTarget={STEPS_ID} className="ui-menu-item">
        {label}
      </button>
      <div
        id={STEPS_ID}
        popover="auto"
        aria-label={label}
        className="ui-dialog"
      >
        <h2 className="ui-dialog-title">{label}</h2>
        <ol className="flex list-decimal flex-col gap-2 pl-5">
          {steps[way].map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <div className="ui-dialog-buttons">
          <button
            type="button"
            popoverTarget={STEPS_ID}
            popoverTargetAction="hide"
            className="ui-button ui-button-primary"
          >
            {closeLabel}
          </button>
        </div>
      </div>
    </>
  );
}
