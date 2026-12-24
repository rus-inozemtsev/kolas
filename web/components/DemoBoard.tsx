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
      <div className="flex h-80 snap-x gap-3 overflow-x-auto text-sm max-md:-mx-gutter max-md:scroll-px-gutter max-md:px-gutter">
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
              className={`flex max-h-full flex-col rounded-panel ${target === column ? "bg-line/50" : "bg-hover/60"}`}
            >
              <p className="flex h-11 shrink-0 items-center gap-2 px-3.5 font-semibold">
                <StatusIcon status={status} />
                {texts[status]}
              </p>
              <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 pt-0.5 pb-2">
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
                        className="flex w-full flex-col gap-2 rounded-control border border-line/70 bg-surface p-3 text-left shadow-xs outline-none hover:border-foreground/35 focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-foreground/30"
                      >
                        <span
                          className={`leading-snug font-medium ${status === "done" ? "text-muted" : ""}`}
                        >
                          {task.title}
                        </span>
                        <span className="flex h-7 w-full items-center justify-between text-xs text-muted tabular-nums">
                          {task.number}
                          <Avatar
                            isMe={task.member === 0}
                            name={texts.exampleMembers[task.member]}
                          />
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
