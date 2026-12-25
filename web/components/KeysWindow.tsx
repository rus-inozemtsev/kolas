/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { X } from "lucide-react";
import type { AppMessages } from "@/lib/messages";

/** Identifier of the window. */
export const KEYS_ID = "keys";

/** Keys that only the Mac app has. */
const DESKTOP_KEYS = ["⌘ ,", "⇧ ⌘ L"];

/** Window with the list of the keys of the board. */
export function KeysWindow({ texts }: { texts: AppMessages }) {
  const keys = [
    ["⌘ K", texts.search],
    ["N", texts.newTask],
    ["Enter", texts.keyOpen],
    ["⌫", texts.keyDelete],
    ["⌃ ⌥ ⌫", texts.keyDeleteOpen],
    ["⌘ Z", texts.keyUndo],
    ["⌘ O", texts.keyAttach],
    ["⇧ ← →", texts.keyMove],
    ["M", texts.myTasks],
    ["T", texts.keySwitch],
    ["1 … 9", texts.keyTeams],
    ["⌘ B", texts.keySidebar],
    ["← ↑ ↓ →", texts.keySelect],
    ["Home End", texts.keyEdge],
    ["Esc", texts.close],
    ["⌘ ,", texts.settings],
    ["⇧ ⌘ L", texts.signOut],
    ["?", texts.keys],
  ];
  return (
    <div
      id={KEYS_ID}
      popover="auto"
      aria-label={texts.keys}
      className="ui-dialog ui-dialog-wide"
    >
      <div className="-mt-1 -mr-2 mb-5 flex items-center justify-between">
        <h2 className="ui-dialog-title m-0">{texts.keys}</h2>
        <button
          type="button"
          popoverTarget={KEYS_ID}
          popoverTargetAction="hide"
          aria-label={texts.close}
          data-hint="Esc"
          className="ui-button ui-button-quiet ui-button-icon"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
      <dl className="ui-keys">
        {keys.map(([key, action]) => (
          <div
            key={key}
            className={DESKTOP_KEYS.includes(key) ? "not-desktop:hidden" : ""}
          >
            <dt>
              {key.split(" ").map((part) => (
                <kbd key={part} className="ui-key">
                  {part}
                </kbd>
              ))}
            </dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
