/**
 * @see https://developer.mozilla.org/en-US/docs/Web/CSS/field-sizing
 */
"use client";

import { useState } from "react";
import { ActionForm } from "@/components/ActionForm";
import type { AppMessages } from "@/lib/messages";
import { toLine } from "@/lib/text";
import { UI_PRIMARY, UI_SECONDARY } from "@/lib/ui";

/** Properties of the form of a new task. */
interface TaskComposerProps {
  texts: AppMessages;
  onCreate: (title: string) => Promise<void>;
  onClose: () => void;
}

/** Card that writes a new task down. It stays open for the next task. */
export function TaskComposer({ texts, onCreate, onClose }: TaskComposerProps) {
  const [title, setTitle] = useState("");
  return (
    <ActionForm
      texts={texts}
      className="flex shrink-0 flex-col gap-2 rounded-control border border-foreground/60 bg-surface p-2.5 shadow-md"
      onSubmit={async () => {
        await onCreate(toLine(title));
        setTitle("");
      }}
    >
      {(isPending) => (
        <>
          <textarea
            autoFocus
            required
            rows={2}
            maxLength={500}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                onClose();
              } else if (
                event.key === "Enter" &&
                !event.metaKey &&
                !event.ctrlKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                if (title.trim() && !isPending) {
                  event.currentTarget.form?.requestSubmit();
                }
              }
            }}
            placeholder={texts.newTask}
            aria-label={texts.newTask}
            className="field-sizing-content w-full shrink-0 resize-none px-0.5 leading-snug outline-none placeholder:text-muted"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isPending || !title.trim()}
              className={UI_PRIMARY}
            >
              {texts.add}
            </button>
            <button type="button" onClick={onClose} className={UI_SECONDARY}>
              {texts.close}
            </button>
          </div>
        </>
      )}
    </ActionForm>
  );
}
