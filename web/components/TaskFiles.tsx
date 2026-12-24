/**
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import { FileText, Plus, X } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useApp } from "@/components/AppContext";
import { UndoNotice } from "@/components/UndoNotice";
import { ApiError, upload } from "@/lib/api";
import { errorText } from "@/lib/error-text";
import { isDesktop } from "@/lib/platform";
import { formatSize } from "@/lib/text";
import type { TaskFile } from "@/lib/types";
import { useRemoval } from "@/lib/use-removal";
import { workspace } from "@/lib/workspace";

/** Properties of the file list. */
interface TaskFilesProps {
  teamId: string;
  taskId: string;
  files: TaskFile[];
}

/** Files of a task with the upload, the download and the removal. */
export function TaskFiles({ teamId, taskId, files }: TaskFilesProps) {
  const { locale, texts } = useApp();
  const input = useRef<HTMLInputElement>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const removal = useRemoval(teamId, "file");

  /** Sends the task if the service has not received it, uploads the files one by one and stops at the first error. */
  const add = async (added: File[]) => {
    setNotice("");
    setIsBusy(true);
    try {
      await workspace().exchange();
      for (const file of added) {
        await upload(teamId, taskId, file);
      }
    } catch (error) {
      setNotice(errorText(texts, error instanceof ApiError ? error.code : ""));
    }
    setIsBusy(false);
    await workspace().exchange();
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
      {files.map(({ id, name, size }) => (
        <div
          key={id}
          className="flex h-10 items-center gap-2.5 rounded-control border border-line bg-card pr-1 pl-3 text-sm pointer-coarse:h-touch"
        >
          <FileText aria-hidden className="size-4 shrink-0 text-faint" />
          <a
            href={`/api/teams/${teamId}/files/${id}`}
            download={name}
            onClick={(event) => {
              if (isDesktop()) {
                event.preventDefault();
                window.location.assign(event.currentTarget.href);
              }
            }}
            className="min-w-0 flex-1 truncate rounded outline-none hover:underline focus-visible:ring-3 focus-visible:ring-foreground/30 focus-visible:ring-inset"
          >
            {name}
          </a>
          <span className="whitespace-nowrap text-faint tabular-nums">
            {formatSize(size, locale)}
          </span>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => removal.remove(id, name)}
            aria-label={`${texts.remove}: ${name}`}
            title={texts.remove}
            className="ui-button ui-button-quiet ui-button-icon"
          >
            <X aria-hidden className="size-4" />
          </button>
        </div>
      ))}
      <label className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-control border border-dashed border-line px-3 py-2 text-sm text-muted hover:border-field hover:text-foreground has-focus-visible:ring-3 has-focus-visible:ring-foreground/30 pointer-coarse:min-h-touch">
        <Plus aria-hidden className="size-4 shrink-0" />
        <span className="min-w-0">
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
        <p role="alert" className="ui-error">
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
