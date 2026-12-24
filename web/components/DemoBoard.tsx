/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { StatusIcon } from "@/components/StatusIcon";
import type { Locale } from "@/lib/locales";
import { messages } from "@/lib/messages";
import { STATUSES } from "@/lib/types";

/** Type of the data of a dragged example. */
const EXAMPLE_TYPE = "application/x-kolas-example";

/** Styles of the width of each column. */
const WIDTHS = ["md:flex-5", "md:flex-4", "md:flex-3"];

/** Change of the column for each key pressed with Shift. */
const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };

/** Task that exists only on the page. */
interface Example {
  number: number;
  title: string;
  member: number;
  column: number;
}

/** Returns the examples in the order of the columns. */
function createExamples(columns: string[][]): Example[] {
  return columns.flatMap((titles, column) =>
    titles.map((title, row) => ({
      number: columns.length * row + column + 1,
      title,
      member: (row + column) % 2,
      column,
    })),
  );
}

/**
 * Board with example tasks that the visitor can move.
 *
 * - accepts a task dragged from another column
 * - moves the pressed task to the next column, and from the last one to the first
 * - moves the focused task with Shift and an arrow key
 * - keeps the focus on the moved task
 */
export function DemoBoard({ locale }: { locale: Locale }) {
  const { app: texts, demo } = messages[locale];
  const [tasks, setTasks] = useState(() => createExamples(texts.exampleTasks));
  const [target, setTarget] = useState<number>();
  const [moved, setMoved] = useState<Example>();
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (moved) {
      button.current?.focus({ preventScroll: true });
      button.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }, [moved]);

  const move = (number: number, column: number) => {
    const task = tasks.find((task) => task.number === number);
    if (task && task.column !== column && STATUSES[column]) {
      const next = { ...task, column };
      setTasks([next, ...tasks.filter((other) => other !== task)]);
      setMoved(next);
    }
  };

  return (
    <section aria-label={demo.title}>
      <div
        data-theme="app-dark"
        className="flex h-88 snap-x gap-3 overflow-x-auto rounded-panel bg-panel px-4 pb-4 text-sm text-foreground max-md:-mx-gutter max-md:scroll-px-4 max-md:rounded-none"
      >
        {STATUSES.map((status, column) => (
          <div
            key={status}
            role="group"
            aria-label={texts[status]}
            onDragOver={(event) => {
              if (event.dataTransfer.types.includes(EXAMPLE_TYPE)) {
                event.preventDefault();
                setTarget(column);
              }
            }}
            onDragLeave={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget as Node | null,
                )
              ) {
                setTarget(undefined);
              }
            }}
            onDrop={(event) => {
              event.preventDefault();
              setTarget(undefined);
              move(Number(event.dataTransfer.getData(EXAMPLE_TYPE)), column);
            }}
            className={`h-full snap-start max-md:w-64 max-md:shrink-0 ${WIDTHS[column]}`}
          >
            <div
              className={`flex h-full flex-col rounded-control ${target === column ? "bg-hover" : ""}`}
            >
              <p className="flex h-12 shrink-0 items-center gap-2 text-sm font-medium">
                <StatusIcon status={status} />
                {texts[status]}
              </p>
              <ul className="-m-1 flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto p-1">
                {tasks
                  .filter((task) => task.column === column)
                  .map((task) => (
                    <li
                      key={task.number}
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.setData(
                          EXAMPLE_TYPE,
                          String(task.number),
                        );
                        event.dataTransfer.effectAllowed = "move";
                      }}
                    >
                      <button
                        ref={task.number === moved?.number ? button : undefined}
                        type="button"
                        onClick={() =>
                          move(task.number, (column + 1) % STATUSES.length)
                        }
                        onKeyDown={(event) => {
                          const step = STEPS[event.code];
                          if (event.shiftKey && step) {
                            event.preventDefault();
                            move(task.number, column + step);
                          }
                        }}
                        className="block w-full rounded-control border border-line bg-card p-3 text-left outline-none hover:border-field focus:border-selected-line focus:bg-selected focus-visible:ring-3 focus-visible:ring-foreground/30"
                      >
                        <span className="flex gap-3">
                          <span
                            className={`min-w-0 flex-1 leading-snug text-pretty wrap-break-word ${status === "done" ? "text-muted" : "font-medium"}`}
                          >
                            {task.title}
                          </span>
                          <Avatar
                            isMe={task.member === 0}
                            className="-my-0.5"
                            name={texts.exampleMembers[task.member]}
                          />
                        </span>
                        <span className="mt-2 flex h-4 items-center text-xs text-faint tabular-nums">
                          {task.number}
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-base text-muted">
        <span className="pointer-coarse:hidden">{demo.hint}</span>
        <span className="hidden pointer-coarse:inline">{demo.touchHint}</span>
      </p>
      <p role="status" className="sr-only">
        {moved && `${moved.title}: ${texts[STATUSES[moved.column]]}`}
      </p>
    </section>
  );
}
