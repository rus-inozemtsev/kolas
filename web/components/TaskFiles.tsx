/**
 * @see https://nextjs.org/docs/app/api-reference/functions/use-router
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file
 * @see https://lucide.dev/guide/packages/lucide-react
 */
"use client";

import { FileText, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { UndoNotice } from "@/components/UndoNotice";
import { ApiError, upload } from "@/lib/api";
import { type ErrorTexts, errorText } from "@/lib/error-text";
import type { TaskFile } from "@/lib/types";
import { UI_ICON } from "@/lib/ui";
import { useRemoval } from "@/lib/use-removal";

/** Properties of the file list. */
interface TaskFilesProps {
  teamId: string;
  taskId: string;
  files: (TaskFile & { sizeText: string })[];
  texts: ErrorTexts & {
    files: string;
    addFile: string;
    dropFiles: string;
    uploading: string;
    remove: string;
    removed: string;
    undo: string;
  };
}

/** Files of a task with the upload, the download and the removal. */
export function TaskFiles({ teamId, taskId, files, texts }: TaskFilesProps) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const describe = (error: unknown) =>
    errorText(texts, error instanceof ApiError ? error.code : "");

  const removal = useRemoval((error) => {
    setNotice(error ? describe(error) : "");
    router.refresh();
  });
  const visible = files.filter(({ id }) => !removal.hidden.has(id));

  /** Uploads files one by one and stops at the first error. */
  const add = async (added: File[]) => {
    setNotice("");
    setIsBusy(true);
    try {
      for (const file of added) {
        await upload(teamId, taskId, file);
      }
    } catch (error) {
      setNotice(describe(error));
    }
    setIsBusy(false);
    router.refresh();
  };

  const handleKeys = useEffectEvent((event: KeyboardEvent) => {
    const isField = (event.target as Element).closest("input, textarea");
    if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) {
      return;
    }
    if (event.code === "KeyO") {
      event.preventDefault();
      input.current?.click();
    } else if (event.code === "KeyZ" && !isField && removal.pending) {
      event.preventDefault();
      removal.undo();
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeys(event);
    document.addEventListener("keydown", listener, true);
    return () => document.removeEventListener("keydown", listener, true);
  }, []);

  return (
    <section
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes("Files")) {
          event.preventDefault();
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        if (!isBusy && event.dataTransfer.files.length > 0) {
          void add([...event.dataTransfer.files]);
        }
      }}
      className="flex shrink-0 flex-col gap-1.5"
    >
      <h3 className="text-xs text-faint">{texts.files}</h3>
      {visible.map(({ id, name, sizeText }) => (
        <div
          key={id}
          className="flex h-10 items-center gap-2.5 rounded-control border border-line bg-card pr-1 pl-3 text-[0.8125rem] pointer-coarse:h-touch"
        >
          <FileText aria-hidden className="size-4 shrink-0 text-faint" />
          <a
            href={`/api/teams/${teamId}/files/${id}`}
            download={name}
            className="min-w-0 flex-1 truncate rounded outline-none hover:underline focus-visible:underline"
          >
            {name}
          </a>
          <span className="whitespace-nowrap text-faint tabular-nums">
            {sizeText}
          </span>
          <button
            type="button"
            disabled={isBusy}
            onClick={() =>
              removal.remove({
                id,
                name,
                path: `/api/teams/${teamId}/files/${id}`,
              })
            }
            aria-label={`${texts.remove}: ${name}`}
            title={texts.remove}
            className={UI_ICON}
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      ))}
      <label className="flex h-10 cursor-pointer items-center gap-2.5 rounded-control border border-dashed border-line px-3 text-[0.8125rem] text-muted hover:border-field hover:text-foreground has-focus-visible:border-selected-line has-focus-visible:text-foreground pointer-coarse:h-touch">
        <Plus aria-hidden className="size-4 shrink-0" />
        <span className="min-w-0 truncate">
          {isBusy ? texts.uploading : texts.dropFiles}
        </span>
        <input
          ref={input}
          type="file"
          multiple
          disabled={isBusy}
          aria-label={texts.addFile}
          className="sr-only"
          onChange={(event) => {
            const added = [...(event.target.files ?? [])];
            event.target.value = "";
            if (added.length > 0) {
              void add(added);
            }
          }}
        />
      </label>
      {notice && (
        <p role="alert" className="text-danger">
          {notice}
        </p>
      )}
      {removal.pending && (
        <UndoNotice
          name={removal.pending.name}
          removedText={texts.removed}
          undoText={texts.undo}
          onUndo={removal.undo}
        />
      )}
    </section>
  );
}
