"use client";

import { Modal, ModalHeader } from "@/components/Modal";
import type { AppMessages } from "@/lib/messages";
import { UI_DANGER, UI_PRIMARY, UI_SECONDARY } from "@/lib/ui";

/** Properties of the question. */
interface ConfirmDialogProps {
  title: string;
  text: string;
  /** Label of the button that confirms the action. */
  action: string;
  texts: AppMessages;
  onConfirm: () => void;
  onClose: () => void;
}

/** Question before an action that cannot be undone. */
export function ConfirmDialog({
  title,
  text,
  action,
  texts,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal title={title} onClose={onClose}>
      <ModalHeader closeLabel={texts.close} onClose={onClose}>
        <span className="truncate">{title}</span>
      </ModalHeader>
      <div className="flex flex-col gap-4 p-4">
        <p>{text}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-focus
            onClick={onConfirm}
            className={`${UI_PRIMARY} ${UI_DANGER}`}
          >
            {action}
          </button>
          <button type="button" onClick={onClose} className={UI_SECONDARY}>
            {texts.cancel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
