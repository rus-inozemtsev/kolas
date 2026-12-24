"use client";

import { Key } from "@/components/Key";
import type { AppMessages } from "@/lib/messages";
import { UI_SECONDARY } from "@/lib/ui";

/** Properties of the message. */
interface UndoNoticeProps {
  /** Name of the removed item. */
  name: string;
  texts: AppMessages;
  onUndo: () => void;
}

/** Message about a removed item with the button that returns it. */
export function UndoNotice({ name, texts, onUndo }: UndoNoticeProps) {
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-40 mx-auto flex w-fit max-w-dialog items-center gap-3 rounded-panel border border-line bg-surface py-2 pr-2 pl-4 shadow-lg"
    >
      <span className="min-w-0 truncate">
        {texts.removed}: {name}
      </span>
      <button type="button" onClick={onUndo} className={UI_SECONDARY}>
        {texts.undo}
        <Key>⌘Z</Key>
      </button>
    </div>
  );
}
