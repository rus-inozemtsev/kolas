/**
 * @see https://react.dev/reference/react/useSyncExternalStore
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 */
"use client";

import { useSyncExternalStore } from "react";
import {
  getInstallWay,
  promptInstall,
  subscribeToInstall,
} from "@/lib/install";
import { UI_ITEM, UI_PRIMARY } from "@/lib/ui";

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
        className={UI_ITEM}
      >
        {label}
      </button>
    );
  }
  return (
    <>
      <button type="button" popoverTarget={STEPS_ID} className={UI_ITEM}>
        {label}
      </button>
      <div
        id={STEPS_ID}
        popover="auto"
        aria-label={label}
        className="m-auto w-[calc(100%-2rem)] max-w-dialog rounded-panel border border-line bg-surface p-5 text-sm text-foreground shadow-xl backdrop:bg-black/40"
      >
        <h2 className="text-lg">{label}</h2>
        <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5">
          {steps[way].map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <button
          type="button"
          popoverTarget={STEPS_ID}
          popoverTargetAction="hide"
          className={`mt-5 ${UI_PRIMARY}`}
        >
          {closeLabel}
        </button>
      </div>
    </>
  );
}
