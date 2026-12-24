"use client";

import { Modal, ModalHeader } from "@/components/Modal";
import type { AppMessages } from "@/lib/messages";

/** Properties of the window with the keys. */
interface KeysDialogProps {
  texts: AppMessages;
  onClose: () => void;
}

/** Window with the list of the keys of the board. */
export function KeysDialog({ texts, onClose }: KeysDialogProps) {
  const keys = [
    ["N", texts.newTask],
    ["⌘ K", texts.search],
    ["T", texts.team],
    ["M", texts.mine],
    ["← ↑ ↓ →", texts.keySelect],
    ["Home End", texts.keyEdge],
    ["Enter", texts.keyOpen],
    ["⇧ ← →", texts.keyMove],
    ["⌫", texts.keyDelete],
    ["⌘ Z", texts.keyUndo],
    ["⌘ O", texts.keyAttach],
    ["⌘ ↩", texts.keySave],
    ["Esc", texts.close],
    ["?", texts.keys],
  ];
  return (
    <Modal title={texts.keys} variant="wide" onClose={onClose}>
      <ModalHeader closeLabel={texts.close} onClose={onClose}>
        {texts.keys}
      </ModalHeader>
      <dl className="grid gap-x-8 sm:grid-cols-2 overflow-y-auto px-4 py-2">
        {keys.map(([key, action]) => (
          <div
            key={key}
            className="flex min-h-10 items-center border-b border-line/70 justify-between gap-4 py-1.5"
          >
            <dt>{action}</dt>
            <dd className="flex gap-1 whitespace-nowrap">
              {key.split(" ").map((part) => (
                <kbd
                  key={part}
                  className="inline-flex h-6 min-w-6 items-center font-sans justify-center rounded-md border border-line bg-surface px-1.5 text-xs font-semibold"
                >
                  {part}
                </kbd>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
