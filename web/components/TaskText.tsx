/**
 * @see https://nextjs.org/docs/app/guides/server-actions
 * @see https://developer.mozilla.org/en-US/docs/Web/API/Window/pagehide_event
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/field-sizing
 */
"use client";

import { useRouter } from "next/navigation";
import {
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { type TaskChange, updateTask } from "@/lib/actions";
import { send } from "@/lib/api";
import { toLine } from "@/lib/text";

/** Pause in typing after which the changes are saved, in milliseconds. */
const DELAY = 600;

/** Properties of the texts. */
interface TaskTextProps {
  teamId: string;
  taskId: string;
  title: string;
  description: string;
  texts: {
    name: string;
    description: string;
    descriptionHint: string;
    saving: string;
    saved: string;
    failed: string;
  };
  /** Caption with the date of the task. */
  created: string;
  /** Fields between the title and the description. */
  fields: ReactNode;
  /** Contents after the description. */
  children: ReactNode;
}

/**
 * Title and description of a task that save themselves.
 *
 * - saves the changed texts after a pause in typing
 * - saves the rest when the task or the page closes
 * - does not save an empty title
 * - shows the state in words
 */
export function TaskText({
  teamId,
  taskId,
  title,
  description,
  texts,
  created,
  fields,
  children,
}: TaskTextProps) {
  const router = useRouter();
  const titleField = useRef<HTMLTextAreaElement>(null);
  const saved = useRef({ title, description });
  const current = useRef({ title, description });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [state, setState] = useState("");

  /** Returns the texts that differ from the saved ones. */
  const takeChanges = (): TaskChange | null => {
    clearTimeout(timer.current);
    const next = current.current;
    const change: TaskChange = {};
    if (next.title && next.title !== saved.current.title) {
      change.title = next.title;
    }
    if (next.description !== saved.current.description) {
      change.description = next.description;
    }
    return Object.keys(change).length > 0 ? change : null;
  };

  const save = async () => {
    const change = takeChanges();
    if (!change) {
      return;
    }
    const previous = saved.current;
    saved.current = { ...previous, ...change };
    setState(texts.saving);
    const error = await updateTask(teamId, taskId, change).catch(
      () => texts.failed,
    );
    if (error) {
      saved.current = previous;
    }
    setState(error ?? texts.saved);
  };

  const edit = (change: TaskChange) => {
    current.current = { ...current.current, ...change };
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void save(), DELAY);
  };

  const flush = useEffectEvent(() => {
    const change = takeChanges();
    if (change) {
      saved.current = { ...saved.current, ...change };
      void send("PATCH", `/api/teams/${teamId}/tasks/${taskId}`, change, {
        keepalive: true,
      })
        .then(() => router.refresh())
        .catch(() => undefined);
    }
  });

  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) {
      const field = titleField.current;
      field?.focus({ preventScroll: true });
      field?.setSelectionRange(field.value.length, field.value.length);
    }
    const listener = () => flush();
    window.addEventListener("pagehide", listener);
    return () => {
      window.removeEventListener("pagehide", listener);
      listener();
    };
  }, []);

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain px-4 pt-1 pb-6 md:px-6">
        <div className="flex flex-col gap-4">
          <textarea
            ref={titleField}
            rows={1}
            maxLength={500}
            defaultValue={title}
            aria-label={texts.name}
            onChange={(event) => edit({ title: toLine(event.target.value) })}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault();
                void save();
              }
            }}
            className="-mx-2 field-sizing-content shrink-0 resize-none rounded-control px-2 py-1 text-2xl leading-tight font-semibold tracking-tight outline-none hover:bg-hover focus:bg-transparent"
          />
          {fields}
        </div>
        <textarea
          rows={3}
          maxLength={20000}
          defaultValue={description}
          aria-label={texts.description}
          placeholder={texts.descriptionHint}
          onChange={(event) => edit({ description: event.target.value })}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              void save();
            }
          }}
          className="-mx-2 field-sizing-content min-h-24 shrink-0 resize-none rounded-control px-2 py-1 text-[0.9375rem] leading-relaxed outline-none placeholder:text-faint hover:bg-hover focus:bg-transparent pointer-coarse:text-base"
        />
        {children}
      </div>
      <p className="flex h-11 shrink-0 items-center justify-between gap-4 border-t border-line px-4 text-xs text-faint md:px-6">
        <span role="status">{state}</span>
        <span>{created}</span>
      </p>
    </>
  );
}
