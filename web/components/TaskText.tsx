/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/field-sizing
 */
import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { useApp } from "@/components/AppContext";
import { type TaskChange, updateTask } from "@/lib/task-actions";
import { formatDate, toLine } from "@/lib/text";
import type { Task } from "@/lib/types";
import { useWorkspace } from "@/lib/use-workspace";
import { RESTART_EVENT } from "@/lib/workspace";

/** Pause in typing after which the changes are saved, in milliseconds. */
const DELAY = 400;

/** Properties of the texts. */
interface TaskTextProps {
  teamId: string;
  task: Task;
  /** Fields between the title and the description. */
  fields: ReactNode;
  /** Contents after the description. */
  children: ReactNode;
}

/**
 * Title and description of a task that save themselves.
 *
 * - keeps the typed text apart until a pause in typing, then saves it on the device
 * - saves the rest when the task or the page closes
 * - does not save an empty title
 * - shows the state in words
 */
export function TaskText({ teamId, task, fields, children }: TaskTextProps) {
  const { locale, texts } = useApp();
  const { status, queue } = useWorkspace();
  const titleField = useRef<HTMLTextAreaElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [draft, setDraft] = useState<{ title?: string; description?: string }>(
    {},
  );
  const [isEdited, setIsEdited] = useState(false);

  const change: TaskChange = {};
  const title = toLine(draft.title ?? "");
  if (title && title !== task.title) {
    change.title = title;
  }
  if (draft.description !== undefined) {
    change.description = draft.description;
  }
  const isChanged = Object.keys(change).length > 0;

  const save = () => {
    clearTimeout(timer.current);
    if (isChanged) {
      updateTask(teamId, task.id, change);
      setIsEdited(true);
      setDraft(title === draft.title ? {} : { title: draft.title });
    }
  };
  const saveDraft = useEffectEvent(save);

  useEffect(() => {
    timer.current = setTimeout(() => saveDraft(), DELAY);
    return () => clearTimeout(timer.current);
  }, [draft]);

  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) {
      const field = titleField.current;
      field?.focus({ preventScroll: true });
      field?.setSelectionRange(field.value.length, field.value.length);
    }
    const listener = () => saveDraft();
    window.addEventListener("pagehide", listener, { capture: true });
    window.addEventListener(RESTART_EVENT, listener, { capture: true });
    return () => {
      window.removeEventListener("pagehide", listener, { capture: true });
      window.removeEventListener(RESTART_EVENT, listener, { capture: true });
      listener();
    };
  }, []);

  const isWaiting = isChanged || queue.some(({ record }) => record === task.id);
  const waitingText = status === "offline" ? texts.saveLater : texts.saving;
  const isVisible = isEdited || task.number === undefined;
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-4 pt-1 pb-6 md:px-6">
        <div className="flex flex-col gap-4">
          <textarea
            ref={titleField}
            rows={1}
            maxLength={500}
            value={draft.title ?? task.title}
            aria-label={texts.name}
            onChange={(event) =>
              setDraft({ ...draft, title: event.target.value })
            }
            onBlur={() => {
              save();
              setDraft({});
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault();
                save();
              }
            }}
            className="-mx-2 field-sizing-content shrink-0 resize-none rounded-control px-2 py-1 text-2xl leading-tight font-semibold tracking-tight outline-none hover:bg-hover focus:bg-transparent"
          />
          {fields}
        </div>
        <textarea
          rows={3}
          maxLength={20000}
          value={draft.description ?? task.description}
          aria-label={texts.description}
          placeholder={texts.descriptionHint}
          onChange={(event) =>
            setDraft({ ...draft, description: event.target.value })
          }
          onBlur={save}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              save();
            }
          }}
          className="-mx-2 field-sizing-content min-h-24 shrink-0 resize-none rounded-control px-2 py-1 text-[0.9375rem] leading-relaxed outline-none placeholder:text-faint hover:bg-hover focus:bg-transparent pointer-coarse:text-base"
        />
        {children}
      </div>
      <p className="flex h-11 shrink-0 items-center justify-between gap-4 border-t border-line px-4 text-xs text-faint md:px-6">
        <span role="status">
          {isVisible && (isWaiting ? waitingText : texts.saved)}
        </span>
        <span suppressHydrationWarning>
          {`${texts.created} ${formatDate(task.createdAt, locale)}`}
        </span>
      </p>
    </>
  );
}
