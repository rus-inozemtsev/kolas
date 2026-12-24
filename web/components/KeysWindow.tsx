/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { X } from "lucide-react";
import { KEYS_ID } from "@/components/Sidebar";
import type { AppMessages } from "@/lib/messages";
import { UI_ICON } from "@/lib/ui";

/** Window with the list of the keys of the board. */
export function KeysWindow({ texts }: { texts: AppMessages }) {
  const keys = [
    ["N", texts.newTask],
    ["⌘ K", texts.search],
    ["T", texts.keySwitch],
    ["1 … 9", texts.keyTeams],
    ["M", texts.myTasks],
    ["← ↑ ↓ →", texts.keySelect],
    ["Home End", texts.keyEdge],
    ["Enter", texts.keyOpen],
    ["⇧ ← →", texts.keyMove],
    ["⌫", texts.keyDelete],
    ["⌃ ⌥ ⌫", texts.keyDeleteOpen],
    ["⌘ Z", texts.keyUndo],
    ["⌘ O", texts.keyAttach],
    ["Esc", texts.close],
    ["?", texts.keys],
  ];
  return (
    <div
      id={KEYS_ID}
      popover="auto"
      aria-label={texts.keys}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-dialog-wide overflow-y-auto rounded-panel border border-line bg-surface text-sm text-foreground shadow-xl backdrop:bg-black/40"
    >
      <div className="flex h-12 items-center justify-between pr-2 pl-4">
        <h2>{texts.keys}</h2>
        <button
          type="button"
          popoverTarget={KEYS_ID}
          popoverTargetAction="hide"
          aria-label={texts.close}
          className={UI_ICON}
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
      <dl className="grid gap-x-8 px-4 pb-3 sm:grid-cols-2">
        {keys.map(([key, action]) => (
          <div
            key={key}
            className="flex min-h-9 items-center justify-between gap-4 border-t border-line py-1"
          >
            <dt>{action}</dt>
            <dd className="flex gap-1 whitespace-nowrap">
              {key.split(" ").map((part) => (
                <kbd
                  key={part}
                  className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-line bg-hover px-1.5 font-sans text-xs font-medium"
                >
                  {part}
                </kbd>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
