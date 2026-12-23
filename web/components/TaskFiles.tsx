/**
 * @see https://swr.vercel.app/docs/mutation
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file
 */
"use client";

import { useState } from "react";
import useSWR from "swr";
import { ApiError, load, send, upload } from "@/lib/api";
import { type AppMessages, errorText } from "@/lib/messages";
import { TEXT_BUTTON } from "@/lib/styles";
import type { TaskFile } from "@/lib/types";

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
  const { data: files = [], mutate } = useSWR<TaskFile[]>(
    `/api/teams/${teamId}/tasks/${taskId}/files`,
    load,
  );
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

  const remove = (id: string) => {
    if (window.confirm(texts.deleteFile)) {
      void run(() => send("DELETE", `/api/teams/${teamId}/files/${id}`));
    }
  };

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
    >
      <h3 className="font-heading font-semibold">{texts.files}</h3>
      {files.length > 0 && (
        <ul className="mt-2 border-t border-line">
          {files.map(({ id, name, size }) => (
            <li
              key={id}
              className="flex items-baseline gap-4 border-b border-line py-2"
            >
              <a
                href={`/api/teams/${teamId}/files/${id}`}
                download={name}
                className="min-w-0 flex-1 truncate hover:text-danger"
              >
                {name}
              </a>
              <span className="text-base whitespace-nowrap text-muted">
                {formatSize(size, locale)}
              </span>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => remove(id)}
                className={`text-muted ${TEXT_BUTTON}`}
              >
                {texts.remove}
              </button>
            </li>
          ))}
        </ul>
      )}
      <label
        className={`mt-3 inline-block cursor-pointer focus-within:border-foreground ${TEXT_BUTTON}`}
      >
        {isBusy ? texts.uploading : texts.addFile}
        <input
          type="file"
          multiple
          disabled={isBusy}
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
        <p role="alert" className="mt-2 text-danger">
          {notice}
        </p>
      )}
    </section>
  );
}
