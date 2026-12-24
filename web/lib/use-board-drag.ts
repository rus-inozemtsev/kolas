/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API
 */
import { useEffect, useEffectEvent } from "react";
import type { Status } from "@/lib/types";

/** Type of the data of a dragged task. */
const TASK_TYPE = "application/x-kolas-task";

/** Returns the column under the pointer. */
function findColumn(event: DragEvent): HTMLElement | null {
  return (event.target as Element).closest<HTMLElement>("[data-column]");
}

/** Marks the column that accepts the dragged task. */
function markTarget(target: HTMLElement | null): void {
  for (const column of document.querySelectorAll("[data-column]")) {
    column.toggleAttribute("data-target", column === target);
  }
}

/**
 * Lets the user drag a task to another column.
 *
 * - writes the identifier of the task to the dragged data
 * - marks the column under the pointer
 * - calls the action with the task and the status of the column
 */
export function useBoardDrag(
  onMove: (taskId: string, status: Status) => void,
): void {
  const drop = useEffectEvent(onMove);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener(
      "dragstart",
      (event) => {
        const card = (event.target as Element).closest?.<HTMLElement>(
          "[data-task]",
        );
        if (card?.dataset.task && event.dataTransfer) {
          event.dataTransfer.setData(TASK_TYPE, card.dataset.task);
          event.dataTransfer.effectAllowed = "move";
        }
      },
      { signal },
    );
    document.addEventListener(
      "dragover",
      (event) => {
        const column = findColumn(event);
        if (event.dataTransfer?.types.includes(TASK_TYPE)) {
          markTarget(column);
          if (column) {
            event.preventDefault();
          }
        }
      },
      { signal },
    );
    document.addEventListener("dragend", () => markTarget(null), { signal });
    document.addEventListener(
      "drop",
      (event) => {
        const taskId = event.dataTransfer?.getData(TASK_TYPE);
        const status = findColumn(event)?.dataset.column;
        markTarget(null);
        if (taskId && status) {
          event.preventDefault();
          drop(taskId, status as Status);
        }
      },
      { signal },
    );
    return () => controller.abort();
  }, []);
}
