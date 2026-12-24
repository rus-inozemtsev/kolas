import { Key } from "@/components/Key";
import { NOTICE_PLACE } from "@/lib/ui";

/** Properties of the message. */
interface UndoNoticeProps {
  /** Name of the removed item. */
  name: string;
  removedText: string;
  undoText: string;
  onUndo: () => void;
}

/** Message about a removed item with the button that returns it. */
export function UndoNotice({
  name,
  removedText,
  undoText,
  onUndo,
}: UndoNoticeProps) {
  return (
    <div role="status" className={`ui-notice z-40 ${NOTICE_PLACE}`}>
      <span className="min-w-0 truncate">
        {removedText}: {name}
      </span>
      <button
        type="button"
        onClick={onUndo}
        className="ui-button ui-button-secondary"
      >
        {undoText}
        <Key>⌘Z</Key>
      </button>
    </div>
  );
}
