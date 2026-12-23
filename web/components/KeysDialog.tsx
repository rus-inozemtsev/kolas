"use client";

import { Modal } from "@/components/Modal";
import type { AppMessages } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";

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
    ["Shift + ← →", texts.keyMove],
    ["⌘ / Ctrl + Enter", texts.keySave],
    ["Esc", texts.close],
    ["?", texts.keys],
  ];
  return (
    <Modal title={texts.keys} onClose={onClose}>
      <div className="flex items-baseline gap-5">
        <h2 className="mr-auto text-2xl">{texts.keys}</h2>
        <button type="button" onClick={onClose} className={TEXT_BUTTON}>
          {texts.close}
        </button>
      </div>
      <dl className="mt-4 border-t border-line">
        {keys.map(([key, action]) => (
          <div
            key={key}
            className="flex items-baseline justify-between gap-4 border-b border-line py-2"
          >
            <dt>{action}</dt>
            <dd className="font-heading text-base font-semibold whitespace-nowrap">
              {key}
            </dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}
