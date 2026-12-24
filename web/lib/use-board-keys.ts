/**
 * @see https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/code
 * @see https://react.dev/reference/react/useEffectEvent
 */
import { useEffect, useEffectEvent } from "react";

/** Selector of the elements that handle the keys themselves. */
const FIELDS = "input, textarea, select, dialog, details";

/** Direction of each arrow key: the change of the column and of the position in it. */
const ARROWS: Record<string, { column: number; row: number }> = {
  ArrowLeft: { column: -1, row: 0 },
  ArrowRight: { column: 1, row: 0 },
  ArrowUp: { column: 0, row: -1 },
  ArrowDown: { column: 0, row: 1 },
};

/** Actions of the keys of the board. */
interface BoardKeys {
  onNew: () => void;
  onSearch: () => void;
  onTeam: () => void;
  onToggleMine: () => void;
  onHelp: () => void;
  /** Moves a task by the given number of columns. */
  onMove: (taskId: string, step: number) => void;
}

/** Moves the focus to the card of a task. */
export function focusTask(taskId: string): void {
  document
    .querySelector<HTMLElement>(`[data-task="${CSS.escape(taskId)}"]`)
    ?.focus();
}

/**
 * Moves the focus between the cards.
 *
 * - finds the columns with cards
 * - focuses the first card if no card has the focus
 * - otherwise focuses the next card of the column, or the card at the same position in the next column
 */
function moveFocus({ column, row }: { column: number; row: number }): void {
  const columns = [...document.querySelectorAll("[data-column]")]
    .map((element) => [...element.querySelectorAll<HTMLElement>("[data-task]")])
    .filter((cards) => cards.length > 0);
  const x = columns.findIndex((cards) =>
    cards.some((card) => card === document.activeElement),
  );
  if (x === -1) {
    columns[0]?.[0].focus();
    return;
  }
  const y = columns[x].findIndex((card) => card === document.activeElement);
  const target = columns[x + column];
  target?.[
    Math.min(y + row, column === 0 ? Infinity : target.length - 1)
  ]?.focus();
}

/**
 * Handles the keys of the board.
 *
 * - skips keys with modifiers and keys pressed in fields and windows
 * - recognizes letters by the position of the key, so that they work in every layout
 */
export function useBoardKeys(keys: BoardKeys): void {
  const handle = useEffectEvent((event: KeyboardEvent) => {
    const target = event.target as Element;
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      target.closest(FIELDS) ||
      document.querySelector("dialog[open]")
    ) {
      return;
    }
    const arrow = ARROWS[event.code];
    if (arrow) {
      event.preventDefault();
      const taskId = target.getAttribute("data-task");
      if (!event.shiftKey) {
        moveFocus(arrow);
      } else if (taskId && arrow.column !== 0) {
        keys.onMove(taskId, arrow.column);
      }
      return;
    }
    const actions: Record<string, () => void> = {
      KeyN: keys.onNew,
      KeyT: keys.onTeam,
      KeyM: keys.onToggleMine,
      Slash: keys.onSearch,
    };
    const action =
      event.key === "?" || (event.shiftKey && event.code === "Slash")
        ? keys.onHelp
        : actions[event.code];
    if (action) {
      event.preventDefault();
      action();
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handle(event);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, []);
}
