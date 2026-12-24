/**
 * @see https://swr.vercel.app/docs/mutation
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file
 * @see https://lucide.dev/guide/packages/lucide-react
 */
"use client";

import { FileText, Paperclip, X } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import useSWR from "swr";
import { Key } from "@/components/Key";
import { ApiError, load, upload } from "@/lib/api";
import { type AppMessages, errorText } from "@/lib/messages";
import type { TaskFile } from "@/lib/types";
import { UI_ICON, UI_SECONDARY } from "@/lib/ui";
import { useRemoval } from "@/lib/use-removal";

/** Units of the file size, each a thousand times larger than the previous one. */
const UNITS = ["byte", "kilobyte", "megabyte"] as const;

/** Formats the size of a file in the language of the page. */
function formatSize(size: number, locale: string): string {
  const power = Math.min(
    Math.floor(Math.log10(Math.max(size, 1)) / 3),
    UNITS.length - 1,
  );
  return new Intl.NumberFormat(locale, {
    style: "unit",
    unit: UNITS[power],
    maximumFractionDigits: 1,
  }).format(size / 1000 ** power);
}

/** Properties of the file list. */
interface TaskFilesProps {
  teamId: string;
  taskId: string;
  locale: string;
  texts: AppMessages;
  onChange: () => void;
}

/** Files of a task with the upload, the download and the removal. */
export function TaskFiles({
  teamId,
  taskId,
  locale,
  texts,
  onChange,
}: TaskFilesProps) {
  const { data = [], mutate } = useSWR<TaskFile[]>(
    `/api/teams/${teamId}/tasks/${taskId}/files`,
    load,
  );
  const input = useRef<HTMLInputElement>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [notice, setNotice] = useState("");

  /** Runs a change, shows its error and loads the list again. */
  const run = async (change: () => Promise<unknown>) => {
    setNotice("");
    setIsBusy(true);
    try {
      await change();
    } catch (error) {
      setNotice(errorText(texts, error instanceof ApiError ? error.code : ""));
    }
    await mutate().catch(() => undefined);
    setIsBusy(false);
    onChange();
  };

  const add = (added: File[]) =>
    run(async () => {
      for (const file of added) {
        await upload(teamId, taskId, file);
      }
    });

  const removal = useRemoval((error) => {
    if (error) {
      setNotice(errorText(texts, error instanceof ApiError ? error.code : ""));
    }
    void mutate();
    onChange();
  });
  const files = data.filter(({ id }) => !removal.hidden.has(id));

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
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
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
      className="flex shrink-0 flex-col gap-3"
    >
      <h3 className="font-semibold">{texts.files}</h3>
      {files.length > 0 && (
        <ul className="divide-y divide-line/70 rounded-control border border-line bg-surface">
          {files.map(({ id, name, size }) => (
            <li key={id} className="flex h-11 items-center gap-2.5 pr-1.5 pl-3">
              <FileText aria-hidden className="size-4 shrink-0 text-muted" />
              <a
                href={`/api/teams/${teamId}/files/${id}`}
                download={name}
                className="min-w-0 flex-1 truncate rounded outline-none hover:underline focus-visible:underline"
              >
                {name}
              </a>
              <span className="text-xs whitespace-nowrap text-muted tabular-nums">
                {formatSize(size, locale)}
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
            </li>
          ))}
        </ul>
      )}
      {removal.pending && (
        <p role="status" className="flex items-center gap-3">
          <span className="min-w-0 flex-1 truncate text-muted">
            {texts.removed}: {removal.pending.name}
          </span>
          <button type="button" onClick={removal.undo} className={UI_SECONDARY}>
            {texts.undo}
            <Key>⌘Z</Key>
          </button>
        </p>
      )}
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-control border border-dashed border-foreground/25 px-3 py-3.5 text-muted hover:border-foreground/60 hover:text-foreground has-focus-visible:border-foreground has-focus-visible:text-foreground">
        <Paperclip aria-hidden className="size-4 shrink-0" />
        {isBusy ? texts.uploading : texts.dropFiles}
        <Key>⌘O</Key>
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
    </section>
  );
}
