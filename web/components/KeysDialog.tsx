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
    ["/", texts.search],
    ["T", texts.team],
    ["M", texts.mine],
    ["← ↑ ↓ →", texts.keySelect],
    ["Enter", texts.keyOpen],
    ["Shift ← →", texts.keyMove],
    ["⌘ Enter", texts.keySave],
    ["Esc", texts.close],
    ["?", texts.keys],
  ];
  return (
    <Modal title={texts.keys} onClose={onClose}>
      <ModalHeader closeLabel={texts.close} onClose={onClose}>
        {texts.keys}
      </ModalHeader>
      <dl className="divide-y divide-line/70 overflow-y-auto px-5 py-2">
        {keys.map(([key, action]) => (
          <div
            key={key}
            className="flex min-h-10 items-center justify-between gap-4 py-1.5"
          >
            <dt>{action}</dt>
            <dd className="flex gap-1 whitespace-nowrap">
              {key.split(" ").map((part) => (
                <kbd
                  key={part}
                  className="inline-flex h-6 min-w-6 items-center font-sans justify-center rounded-md border border-line bg-white px-1.5 text-xs font-semibold"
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
